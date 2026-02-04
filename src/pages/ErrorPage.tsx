import { useRouteError, isRouteErrorResponse, Link } from "react-router-dom";
import { AlertTriangle, Home, ArrowLeft, Search, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ErrorPage() {
  const error = useRouteError();
  
  let errorMessage = "An unexpected error occurred";
  let errorStatus = 500;
  let errorTitle = "Something went wrong";

  if (isRouteErrorResponse(error)) {
    errorStatus = error.status;
    
    switch (error.status) {
      case 404:
        errorTitle = "Page not found";
        errorMessage = "The page you're looking for doesn't exist or has been moved.";
        break;
      case 401:
        errorTitle = "Unauthorized";
        errorMessage = "You need to be logged in to access this page.";
        break;
      case 403:
        errorTitle = "Access denied";
        errorMessage = "You don't have permission to access this resource.";
        break;
      case 500:
        errorTitle = "Server error";
        errorMessage = "Our servers encountered an error. Please try again later.";
        break;
      default:
        errorMessage = error.statusText || errorMessage;
    }
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30 flex items-center justify-center p-4">
      <Card className="max-w-lg w-full shadow-2xl border-border/50">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mb-4 relative">
            <AlertTriangle className="h-10 w-10 text-destructive" />
            <span className="absolute -bottom-1 -right-1 bg-background border rounded-full px-2 py-0.5 text-xs font-bold text-destructive">
              {errorStatus}
            </span>
          </div>
          <CardTitle className="text-2xl font-display">{errorTitle}</CardTitle>
          <CardDescription className="text-base mt-2">
            {errorMessage}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Button asChild className="flex-1">
              <Link to="/">
                <Home className="h-4 w-4 mr-2" />
                Go Home
              </Link>
            </Button>
            <Button variant="outline" onClick={() => window.history.back()} className="flex-1">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
            <Button variant="ghost" onClick={handleRefresh} className="flex-1">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>

          {errorStatus === 404 && (
            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground text-center mb-3">
                Looking for something specific?
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="link" size="sm" asChild>
                  <Link to="/command-center">Command Center</Link>
                </Button>
                <Button variant="link" size="sm" asChild>
                  <Link to="/training">Training</Link>
                </Button>
                <Button variant="link" size="sm" asChild>
                  <Link to="/site-prep">Site Prep</Link>
                </Button>
                <Button variant="link" size="sm" asChild>
                  <Link to="/journal">Journal</Link>
                </Button>
              </div>
            </div>
          )}

          <p className="text-xs text-center text-muted-foreground pt-2">
            Error Code: {errorStatus} • If this persists, contact support
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
