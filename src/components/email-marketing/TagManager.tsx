import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { EmailContact, useEmailContacts } from "@/hooks/useEmailContacts";
import {
  Plus, Tag, Pencil, Trash2, Save, X, Hash,
  Star, Zap, Heart, Shield, Target, Crown, Flame, Award,
} from "lucide-react";

const TAG_ICONS: { name: string; icon: React.ElementType }[] = [
  { name: "tag", icon: Tag },
  { name: "hash", icon: Hash },
  { name: "star", icon: Star },
  { name: "zap", icon: Zap },
  { name: "heart", icon: Heart },
  { name: "shield", icon: Shield },
  { name: "target", icon: Target },
  { name: "crown", icon: Crown },
  { name: "flame", icon: Flame },
  { name: "award", icon: Award },
];

const TAG_COLORS = [
  "bg-blue-500/15 text-blue-500 border-blue-500/30",
  "bg-green-500/15 text-green-500 border-green-500/30",
  "bg-purple-500/15 text-purple-500 border-purple-500/30",
  "bg-orange-500/15 text-orange-500 border-orange-500/30",
  "bg-pink-500/15 text-pink-500 border-pink-500/30",
  "bg-cyan-500/15 text-cyan-500 border-cyan-500/30",
  "bg-yellow-500/15 text-yellow-500 border-yellow-500/30",
  "bg-red-500/15 text-red-500 border-red-500/30",
];

interface TagConfig {
  name: string;
  icon: string;
  colorIndex: number;
}

interface TagManagerProps {
  contacts: EmailContact[];
  onRefresh: () => void;
}

// Persist tag configs in localStorage
const STORAGE_KEY = "email-tag-configs";

function loadTagConfigs(): TagConfig[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveTagConfigs(configs: TagConfig[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
}

export function getTagConfig(tagName: string): TagConfig {
  const configs = loadTagConfigs();
  const found = configs.find(c => c.name.toLowerCase() === tagName.toLowerCase());
  if (found) return found;
  // Generate deterministic defaults
  const hash = tagName.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return { name: tagName, icon: "tag", colorIndex: hash % TAG_COLORS.length };
}

export function getTagColorClass(tagName: string): string {
  const config = getTagConfig(tagName);
  return TAG_COLORS[config.colorIndex] || TAG_COLORS[0];
}

export function getTagIcon(tagName: string): React.ElementType {
  const config = getTagConfig(tagName);
  return TAG_ICONS.find(i => i.name === config.icon)?.icon || Tag;
}

export function TagManager({ contacts, onRefresh }: TagManagerProps) {
  const { updateContact } = useEmailContacts();
  const { toast } = useToast();

  const allTags = [...new Set(contacts.flatMap(c => c.tags))].sort();
  const [tagConfigs, setTagConfigs] = useState<TagConfig[]>(loadTagConfigs());

  const [showCreate, setShowCreate] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [newTagIcon, setNewTagIcon] = useState("tag");
  const [newTagColor, setNewTagColor] = useState(0);

  const [editingTag, setEditingTag] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editIcon, setEditIcon] = useState("tag");
  const [editColor, setEditColor] = useState(0);

  const getConfig = (tag: string) => {
    const found = tagConfigs.find(c => c.name.toLowerCase() === tag.toLowerCase());
    if (found) return found;
    const hash = tag.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    return { name: tag, icon: "tag", colorIndex: hash % TAG_COLORS.length };
  };

  const handleCreateTag = () => {
    if (!newTagName.trim()) return;
    const exists = tagConfigs.find(c => c.name.toLowerCase() === newTagName.toLowerCase());
    if (exists) {
      toast({ title: "Tag exists", description: "A tag with this name already exists.", variant: "destructive" });
      return;
    }
    const updated = [...tagConfigs, { name: newTagName.trim(), icon: newTagIcon, colorIndex: newTagColor }];
    setTagConfigs(updated);
    saveTagConfigs(updated);
    setNewTagName("");
    setNewTagIcon("tag");
    setNewTagColor(0);
    setShowCreate(false);
    toast({ title: "Tag created", description: `"${newTagName.trim()}" is ready to assign.` });
  };

  const startEdit = (tag: string) => {
    const config = getConfig(tag);
    setEditingTag(tag);
    setEditName(config.name);
    setEditIcon(config.icon);
    setEditColor(config.colorIndex);
  };

  const handleSaveEdit = async () => {
    if (!editingTag || !editName.trim()) return;
    const oldName = editingTag;
    const newName = editName.trim();

    // Update config
    const updated = tagConfigs.filter(c => c.name.toLowerCase() !== oldName.toLowerCase());
    updated.push({ name: newName, icon: editIcon, colorIndex: editColor });
    setTagConfigs(updated);
    saveTagConfigs(updated);

    // If name changed, update all contacts that have this tag
    if (oldName.toLowerCase() !== newName.toLowerCase()) {
      const affected = contacts.filter(c => c.tags.includes(oldName));
      for (const contact of affected) {
        const newTags = contact.tags.map(t => t === oldName ? newName : t);
        await updateContact(contact.id, { tags: newTags } as Partial<EmailContact>);
      }
      if (affected.length > 0) onRefresh();
    }

    setEditingTag(null);
    toast({ title: "Tag updated" });
  };

  const handleDeleteTag = async (tag: string) => {
    if (!confirm(`Delete tag "${tag}" from all contacts?`)) return;

    // Remove from configs
    const updated = tagConfigs.filter(c => c.name.toLowerCase() !== tag.toLowerCase());
    setTagConfigs(updated);
    saveTagConfigs(updated);

    // Remove from all contacts
    const affected = contacts.filter(c => c.tags.includes(tag));
    for (const contact of affected) {
      const newTags = contact.tags.filter(t => t !== tag);
      await updateContact(contact.id, { tags: newTags } as Partial<EmailContact>);
    }
    if (affected.length > 0) onRefresh();
    toast({ title: "Tag deleted", description: `Removed "${tag}" from ${affected.length} contacts.` });
  };

  // Merge: all unique tags from contacts + saved configs
  const allKnownTags = [...new Set([...allTags, ...tagConfigs.map(c => c.name)])].sort();

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold truncate">Tags & Segments</h2>
          <p className="text-xs sm:text-sm text-muted-foreground">{allKnownTags.length} tags · Organize contacts</p>
        </div>
        <Button size="sm" className="w-full sm:w-auto flex-shrink-0" onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4 mr-1" /> New Tag
        </Button>
      </div>

      {/* Create tag dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-[95vw] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Tag</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <Label>Tag Name</Label>
              <Input
                value={newTagName}
                onChange={e => setNewTagName(e.target.value)}
                placeholder="e.g., VIP, Hot Lead, Webinar"
              />
            </div>
            <div>
              <Label className="mb-2 block">Icon</Label>
              <div className="flex gap-1 flex-wrap">
                {TAG_ICONS.map(({ name, icon: Icon }) => (
                  <button
                    key={name}
                    onClick={() => setNewTagIcon(name)}
                    className={`p-2 rounded-md border transition-colors ${
                      newTagIcon === name
                        ? "border-primary bg-primary/10"
                        : "border-transparent hover:bg-muted"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="mb-2 block">Color</Label>
              <div className="flex gap-1 flex-wrap">
                {TAG_COLORS.map((cls, i) => (
                  <button
                    key={i}
                    onClick={() => setNewTagColor(i)}
                    className={`w-8 h-8 rounded-md border-2 transition-all ${cls} ${
                      newTagColor === i ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
                    }`}
                  >
                    <Tag className="h-3 w-3 mx-auto" />
                  </button>
                ))}
              </div>
            </div>
            <Button className="w-full" onClick={handleCreateTag}>
              <Save className="h-4 w-4 mr-1" /> Save Tag
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit tag dialog */}
      <Dialog open={!!editingTag} onOpenChange={open => { if (!open) setEditingTag(null); }}>
        <DialogContent className="max-w-[95vw] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Tag</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <Label>Tag Name</Label>
              <Input value={editName} onChange={e => setEditName(e.target.value)} />
            </div>
            <div>
              <Label className="mb-2 block">Icon</Label>
              <div className="flex gap-1 flex-wrap">
                {TAG_ICONS.map(({ name, icon: Icon }) => (
                  <button
                    key={name}
                    onClick={() => setEditIcon(name)}
                    className={`p-2 rounded-md border transition-colors ${
                      editIcon === name
                        ? "border-primary bg-primary/10"
                        : "border-transparent hover:bg-muted"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="mb-2 block">Color</Label>
              <div className="flex gap-1 flex-wrap">
                {TAG_COLORS.map((cls, i) => (
                  <button
                    key={i}
                    onClick={() => setEditColor(i)}
                    className={`w-8 h-8 rounded-md border-2 transition-all ${cls} ${
                      editColor === i ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
                    }`}
                  >
                    <Tag className="h-3 w-3 mx-auto" />
                  </button>
                ))}
              </div>
            </div>
            <Button className="w-full" onClick={handleSaveEdit}>
              <Save className="h-4 w-4 mr-1" /> Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Tag list */}
      {allKnownTags.length === 0 ? (
        <div className="text-center py-10 sm:py-16 text-muted-foreground">
          <Tag className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 opacity-30" />
          <p className="text-base sm:text-lg font-medium">No tags yet</p>
          <p className="text-xs sm:text-sm">Create tags to segment your contacts</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
          {allKnownTags.map(tag => {
            const config = getConfig(tag);
            const colorCls = TAG_COLORS[config.colorIndex] || TAG_COLORS[0];
            const IconComp = TAG_ICONS.find(i => i.name === config.icon)?.icon || Tag;
            const count = contacts.filter(c => c.tags.includes(tag)).length;

            return (
              <Card key={tag} className="hover:border-primary/30 transition-colors">
                <CardContent className="p-3 sm:p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                      <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center flex-shrink-0 border ${colorCls}`}>
                        <IconComp className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-xs sm:text-sm truncate">{tag}</p>
                        <p className="text-[10px] sm:text-xs text-muted-foreground">{count} contact{count !== 1 ? "s" : ""}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => startEdit(tag)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDeleteTag(tag)}>
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
