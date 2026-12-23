// The top bar: which story you are in, and a nod to the ones still to come.
// Only one story exists, so the other entry is plain text, not a link.
interface StoryNavProps {
  storyTitle: string;
}

export function StoryNav({ storyTitle }: StoryNavProps) {
  return (
    <nav aria-label="Stories" className="flex items-center gap-5 md:gap-8">
      <span className="hidden md:inline">Footsteps in Time</span>
      <ul className="flex items-center gap-5 md:gap-6">
        <li>
          <span
            aria-current="page"
            className="border-b border-[#e6bd68] pb-1 text-[#f3eee4]"
          >
            {storyTitle}
          </span>
        </li>
        <li className="text-[#e8e0d1]/55">
          <span className="hidden sm:inline">More stories coming soon</span>
          <span className="sm:hidden">More soon</span>
        </li>
      </ul>
    </nav>
  );
}
