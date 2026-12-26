import LitText from "./LitText";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
}

export default function SectionHeading({ eyebrow, title, description }: SectionHeadingProps) {
  return (
    <div className="max-w-3xl">
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="h2 mt-3">
        <LitText>{title}</LitText>
      </h2>
      {description && <p className="body-lead mt-5 max-w-2xl">{description}</p>}
    </div>
  );
}
