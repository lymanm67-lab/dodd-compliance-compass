import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Vote, ArrowRight, Shield } from "lucide-react";
import { Link } from "react-router-dom";

export default function PollJoinPage() {
  const [code, setCode] = useState("");
  const navigate = useNavigate();

  const handleJoin = () => {
    if (code.trim().length >= 4) {
      navigate(`/poll/${code.trim().toUpperCase()}`);
    }
  };

  return (
    <>
      <Helmet>
        <title>Join a Poll | Focused Driven Compliance</title>
        <meta name="description" content="Join a live poll to participate in real-time audience engagement." />
      </Helmet>
      <div className="min-h-screen bg-gradient-to-b from-background via-primary/5 to-background flex flex-col">
        <header className="border-b bg-background/80 backdrop-blur-sm p-4">
          <div className="max-w-lg mx-auto flex items-center gap-2">
            <Link to="/" className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <span className="font-bold text-sm">Focused Driven Compliance</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-md shadow-xl">
            <CardContent className="pt-8 pb-8">
              <div className="text-center mb-8">
                <Vote className="h-12 w-12 text-primary mx-auto mb-4" />
                <h1 className="text-2xl font-bold">Join a Live Poll</h1>
                <p className="text-muted-foreground mt-2">
                  Enter the poll code shown on the presenter's screen
                </p>
              </div>

              <div className="space-y-4">
                <Input
                  placeholder="Enter poll code (e.g., DODD24)"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="h-14 text-center text-2xl font-mono tracking-wider uppercase"
                  maxLength={8}
                  autoFocus
                  onKeyDown={(e) => e.key === "Enter" && handleJoin()}
                />
                <Button
                  className="w-full h-12"
                  onClick={handleJoin}
                  disabled={code.trim().length < 4}
                >
                  Join Poll
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </>
  );
}
