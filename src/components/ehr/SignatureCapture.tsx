import { useRef, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PenLine, RotateCcw, Check } from "lucide-react";

interface SignatureCaptureProps {
  signerRole?: string;
  onSign: (data: { signerName: string; signatureDataUrl: string; timestamp: string }) => void;
  onCancel?: () => void;
}

export function SignatureCapture({ signerRole = "Authorizer", onSign, onCancel }: SignatureCaptureProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [signerName, setSignerName] = useState("");

  const getCtx = useCallback(() => canvasRef.current?.getContext("2d"), []);

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const touch = "touches" in e ? e.touches[0] : e;
    return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const ctx = getCtx();
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();
    const ctx = getCtx();
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "hsl(var(--foreground))";
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasDrawn(true);
  };

  const stopDraw = () => setIsDrawing(false);

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = getCtx();
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHasDrawn(false);
    }
  };

  const handleSign = () => {
    if (!hasDrawn || !signerName.trim()) return;
    const dataUrl = canvasRef.current?.toDataURL("image/png") || "";
    onSign({ signerName: signerName.trim(), signatureDataUrl: dataUrl, timestamp: new Date().toISOString() });
  };

  const isValid = hasDrawn && signerName.trim().length > 0;

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <PenLine className="h-5 w-5 text-primary" />
          E-Signature — {signerRole}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Full Name *</Label>
          <Input placeholder="Type your full legal name" value={signerName} onChange={(e) => setSignerName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Draw Signature *</Label>
          <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg overflow-hidden bg-background">
            <canvas
              ref={canvasRef}
              width={460}
              height={140}
              className="w-full cursor-crosshair touch-none"
              onMouseDown={startDraw}
              onMouseMove={draw}
              onMouseUp={stopDraw}
              onMouseLeave={stopDraw}
              onTouchStart={startDraw}
              onTouchMove={draw}
              onTouchEnd={stopDraw}
            />
          </div>
          {hasDrawn && (
            <Button type="button" variant="ghost" size="sm" onClick={clear}>
              <RotateCcw className="h-3 w-3 mr-1" />Clear
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          By signing, I certify that I have reviewed this care plan and authorize its implementation.
        </p>
        <div className="flex justify-end gap-2">
          {onCancel && <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
          <Button onClick={handleSign} disabled={!isValid}>
            <Check className="h-4 w-4 mr-1" />Sign &amp; Authorize
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
