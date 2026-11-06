import { ArrowUpRight, Pin } from "lucide-react";

export interface MarketingJournalPost {
  title: string;
  dek: string;
  image: string;
  href: string;
  label?: string;
}

/** Hosts choose the stories; this is only the editorial layout. */
export function MarketingJournal({ posts }: { posts: MarketingJournalPost[] }) {
  const stories = posts.map((post, index) => (
    <article
      key={post.href}
      className={
        index === 0 ? "marketing-journal__lead" : "marketing-journal__story"
      }
    >
      <a
        href={post.href}
        className="marketing-journal__image"
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          src={post.image}
          alt=""
          width="1200"
          height="675"
          loading="lazy"
          decoding="async"
        />
      </a>
      <div className="marketing-journal__copy">
        <p className="marketing-journal__label">
          {index === 0 ? (
            <>
              <Pin aria-hidden /> Editor’s pick
            </>
          ) : (
            post.label || "Worth a read"
          )}
        </p>
        <h3>
          <a href={post.href}>{post.title}</a>
        </h3>
        <p className="marketing-journal__dek">{post.dek}</p>
        <a
          href={post.href}
          className="marketing-journal__read"
          aria-label={`Read ${post.title}`}
        >
          Read the story <ArrowUpRight aria-hidden />
        </a>
      </div>
    </article>
  ));
  return (
    <div className="marketing-journal" data-test="journal-picks">
      {stories[0]}
      <div className="marketing-journal__aside">{stories.slice(1)}</div>
    </div>
  );
}
