import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const tier = Number(formData.get("tier") || 3);
    const category = (formData.get("category") as string) || "policy";
    const ruleReferences = (formData.get("rule_references") as string) || "";
    const tags = (formData.get("tags") as string) || "";

    if (!file) {
      return new Response(
        JSON.stringify({ error: "No file provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const fileName = file.name;
    const fileExt = fileName.split(".").pop()?.toLowerCase() || "";
    const allowedExts = ["txt", "md", "csv", "pdf", "doc", "docx", "json", "xml"];

    if (!allowedExts.includes(fileExt)) {
      return new Response(
        JSON.stringify({ error: `Unsupported file type: .${fileExt}. Supported: ${allowedExts.join(", ")}` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Extract text content from the file
    let textContent = "";
    const bytes = new Uint8Array(await file.arrayBuffer());

    if (["txt", "md", "csv", "json", "xml"].includes(fileExt)) {
      textContent = new TextDecoder().decode(bytes);
    } else if (fileExt === "pdf") {
      // For PDF, extract raw text (basic extraction)
      textContent = extractTextFromPDFBytes(bytes);
    } else {
      // For doc/docx, store raw and note it needs manual review
      textContent = `[Binary document: ${fileName}] — Content requires manual entry or advanced parsing.`;
    }

    // Upload file to storage
    const storagePath = `golden-library/${user.id}/${Date.now()}_${fileName}`;
    const { error: uploadError } = await supabase.storage
      .from("documents")
      .upload(storagePath, bytes, { contentType: file.type });

    if (uploadError) {
      console.error("Storage upload error:", uploadError);
      // Continue without file storage — content still gets indexed
    }

    // Use AI to summarize and extract metadata
    let aiSummary = "";
    let aiTitle = fileName.replace(/\.[^.]+$/, "").replace(/[_-]/g, " ");

    let aiCategory = category;
    let aiRuleRefs: string[] = [];
    let aiTags: string[] = [];

    if (textContent.length > 100) {
      try {
        const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
        if (lovableApiKey) {
          const aiResponse = await fetch(
            "https://ai.gateway.lovable.dev/v1/chat/completions",
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${lovableApiKey}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                model: "google/gemini-2.5-flash-lite",
                messages: [
                  {
                    role: "user",
                    content: `Analyze this compliance document for an Ohio HCBS waiver agency. Return JSON only:
{
  "title": "concise title for this document",
  "summary": "2-3 sentence summary of what this document covers",
  "rule_references": ["any OAC rule numbers referenced, e.g. OAC 5123:2-2-01"],
  "category": "one of: template, sop, checklist, policy, coaching_script, evidence_standard, rule_reference",
  "tags": ["relevant tags"]
}

Document (first 3000 chars):
${textContent.slice(0, 3000)}`,
                  },
                ],
              }),
            }
          );

          if (aiResponse.ok) {
            const aiData = await aiResponse.json();
            const content = aiData.choices?.[0]?.message?.content || "";
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[0]);
              aiTitle = parsed.title || aiTitle;
              aiSummary = parsed.summary || "";
              if (parsed.rule_references?.length) aiRuleRefs = parsed.rule_references;
              if (parsed.category) aiCategory = parsed.category;
              if (parsed.tags?.length) aiTags = parsed.tags;
            }
          }
        }
      } catch (aiErr) {
        console.error("AI summary failed (non-fatal):", aiErr);
      }
    }

    // Merge user-provided and AI-detected values (user takes priority)
    const finalRuleRefs = ruleReferences
      ? ruleReferences.split(",").map((r: string) => r.trim())
      : aiRuleRefs;
    const finalTags = tags
      ? tags.split(",").map((t: string) => t.trim())
      : aiTags;
    const finalCategory = category !== "policy" ? category : aiCategory;

    // Create Golden Library item
    const { data: libraryItem, error: insertError } = await supabase
      .from("golden_library_items")
      .insert({
        user_id: user.id,
        title: aiTitle,
        description: aiSummary || `Ingested from ${fileName}`,
        tier,
        category: finalCategory,
        content: textContent.slice(0, 50000),
        file_path: storagePath,
        file_name: fileName,
        rule_references: finalRuleRefs,
        tags: finalTags,
        status: "draft",
        version: 1,
        metadata: {
          ingested_at: new Date().toISOString(),
          original_size: bytes.length,
          file_type: fileExt,
          ai_summarized: !!aiSummary,
        },
      })
      .select()
      .single();

    if (insertError) {
      console.error("Insert error:", insertError);
      return new Response(
        JSON.stringify({ error: insertError.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Log the ingestion
    await supabase.from("digital_labor_audit_log").insert({
      user_id: user.id,
      action: "document_ingested",
      source: "golden_library",
      details: {
        file_name: fileName,
        file_type: fileExt,
        library_item_id: libraryItem.id,
        tier,
        category,
        content_length: textContent.length,
        ai_summarized: !!aiSummary,
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        item: libraryItem,
        summary: aiSummary,
        content_length: textContent.length,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Ingestion error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Ingestion failed" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

/**
 * Basic PDF text extraction — pulls text between stream/endstream markers.
 * For production, consider a dedicated PDF library.
 */
function extractTextFromPDFBytes(bytes: Uint8Array): string {
  const raw = new TextDecoder("latin1").decode(bytes);
  const textChunks: string[] = [];

  // Extract text objects between BT and ET markers
  const btEtRegex = /BT\s([\s\S]*?)ET/g;
  let match;
  while ((match = btEtRegex.exec(raw)) !== null) {
    const block = match[1];
    // Extract text from Tj and TJ operators
    const tjRegex = /\(([^)]*)\)\s*Tj/g;
    let tjMatch;
    while ((tjMatch = tjRegex.exec(block)) !== null) {
      textChunks.push(tjMatch[1]);
    }
    // TJ array
    const tjArrayRegex = /\[([^\]]*)\]\s*TJ/g;
    let arrMatch;
    while ((arrMatch = tjArrayRegex.exec(block)) !== null) {
      const inner = arrMatch[1];
      const strings = inner.match(/\(([^)]*)\)/g);
      if (strings) {
        textChunks.push(strings.map((s) => s.slice(1, -1)).join(""));
      }
    }
  }

  const result = textChunks.join(" ").replace(/\\n/g, "\n").replace(/\s+/g, " ").trim();
  return result || "[PDF content could not be extracted — manual review recommended]";
}
