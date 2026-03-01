import { Button } from "@/components/ui/button";
import { Share2 } from "lucide-react";

interface SocialShareButtonsProps {
  text: string;
  url: string;
}

const SocialShareButtons = ({ text, url }: SocialShareButtonsProps) => {
  const shareOnX = () => {
    const encoded = encodeURIComponent(`${text} ${url}`);
    window.open(`https://twitter.com/intent/tweet?text=${encoded}`, "_blank");
  };

  const shareOnLinkedIn = () => {
    const encodedUrl = encodeURIComponent(url);
    const encodedText = encodeURIComponent(text);
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}&summary=${encodedText}`,
      "_blank"
    );
  };

  return (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={shareOnX} className="flex-1">
        <Share2 className="h-4 w-4 mr-1" /> Share on X
      </Button>
      <Button variant="outline" size="sm" onClick={shareOnLinkedIn} className="flex-1">
        <Share2 className="h-4 w-4 mr-1" /> LinkedIn
      </Button>
    </div>
  );
};

export default SocialShareButtons;
