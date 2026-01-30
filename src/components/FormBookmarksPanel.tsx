import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookmarkIcon, Trash2, Eye, FileText } from "lucide-react";
import { BookmarkedForm } from "@/hooks/useFormBookmarks";
import { IframeLinkViewer } from "./IframeLinkViewer";

interface FormBookmarksPanelProps {
  bookmarks: BookmarkedForm[];
  onRemove: (id: string) => void;
}

export function FormBookmarksPanel({ bookmarks, onRemove }: FormBookmarksPanelProps) {
  if (bookmarks.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-8 text-center">
          <BookmarkIcon className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <h3 className="font-medium text-foreground mb-1">No Bookmarked Forms</h3>
          <p className="text-sm text-muted-foreground">
            Click the bookmark icon on any form to save it here for quick access.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <BookmarkIcon className="w-5 h-5 text-primary fill-primary" />
          My Bookmarked Forms
          <Badge variant="secondary">{bookmarks.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {bookmarks.map((bookmark) => (
          <div
            key={bookmark.id}
            className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
          >
            <FileText className="w-5 h-5 text-primary flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm truncate">{bookmark.name}</h4>
              <p className="text-xs text-muted-foreground">{bookmark.category}</p>
            </div>
            <div className="flex items-center gap-1">
              <IframeLinkViewer
                url={bookmark.url}
                title={bookmark.name}
                showDownload
                buttonVariant="ghost"
                buttonSize="icon"
                triggerLabel=""
              >
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Eye className="w-4 h-4" />
                </Button>
              </IframeLinkViewer>
              <IframeLinkViewer
                url={bookmark.url}
                title={bookmark.name}
                description={bookmark.category}
                showDownload
                showExternalLink={false}
              >
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <FileText className="w-4 h-4 text-muted-foreground hover:text-primary" />
                </Button>
              </IframeLinkViewer>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={() => onRemove(bookmark.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
