import { Heart } from "lucide-react";
import "./ContentLikeButton.css";

const ContentLikeButton = ({ count = 0, isLiked, isLiking, onLike }) => {
  return (
    <button
      type="button"
      className={`content-like-button ${isLiked ? "liked" : ""}`}
      onClick={onLike}
      disabled={isLiked || isLiking}
      aria-label={isLiked ? "You liked this" : "Like this content"}
    >
      <Heart size={19} fill={isLiked ? "currentColor" : "none"} />

      <span>{isLiked ? "Liked" : "Like"}</span>

      <span className="content-like-count">{count}</span>
    </button>
  );
};

export default ContentLikeButton;
