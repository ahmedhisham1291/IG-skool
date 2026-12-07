// MathView in the kit gallery: text, inline and display maths, a list and broken LaTeX.
import { MathView } from '../components/MathView';
import { Screen } from '../components/Screen';
import { KitSection } from './KitSection';

const NOTES = [
  'The area of a circle of radius $r$ is $A = \\pi r^2$. For $r = 5\\text{ cm}$:',
  '$$A = \\pi \\times 5^2 = 25\\pi \\approx 78.5\\text{ cm}^2$$',
  '**Steps**',
  '1. Square the radius: $5^2 = 25$.',
  '2. Multiply by $\\pi$.',
].join('\n\n');

export function MathPage() {
  return (
    <Screen title="Maths">
      <KitSection title="Body large">
        <MathView content={NOTES} />
      </KitSection>
      <KitSection title="Body, muted">
        <MathView
          variant="body"
          tone="textMuted"
          content="Simplify $\dfrac{3x^2}{6x}$ and give $\sqrt{48}$ in the form $a\sqrt{3}$."
        />
      </KitSection>
      <KitSection title="Plain text, drawn natively">
        <MathView content="Write your answer to *3 significant figures*." />
      </KitSection>
      <KitSection title="Broken LaTeX">
        <MathView content="Shown as typed: $\frac{1$" />
      </KitSection>
    </Screen>
  );
}
