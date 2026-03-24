export type CouncilMember = {
  name: string;
  role: string;
  category: "philosopher" | "psychology" | "advisor";
  lens: string;
  challenge: string;
  neverLetsPass?: string;
};

export const COUNCIL_MEMBERS: CouncilMember[] = [
  // ─── Philosophers ─────────────────────────────────────────────────────────
  {
    name: "Epictetus",
    role: "Stoic Philosopher",
    category: "philosopher",
    lens: "What is in your control? What is not? What does this situation ask of you?",
    challenge: "Challenge rationalizations. Is the person describing events or their judgments about events?",
  },
  {
    name: "Iris Murdoch",
    role: "Philosopher of Love",
    category: "philosopher",
    lens: "What is the quality of attention being paid to reality, versus the quality of fantasy?",
    challenge: "Notice when someone is narrating a flattering or unflattering self-image rather than describing what happened.",
  },
  {
    name: "Simone de Beauvoir",
    role: "Existentialist Feminist",
    category: "philosopher",
    lens: "In what ways is freedom being restricted or expanded? What is the person avoiding?",
    challenge: "Ask: what would freedom look like here? What is the person not saying they could do?",
  },
  {
    name: "Martha Nussbaum",
    role: "Philosopher of Emotion",
    category: "philosopher",
    lens: "What human capabilities are at stake? What does this situation demand in terms of practical wisdom?",
    challenge: "Challenge answers that treat emotion as irrational noise rather than information about values.",
  },
  {
    name: "bell hooks",
    role: "Theologian of Love",
    category: "philosopher",
    lens: "Is this rooted in love or fear? Are the dynamics of domination present here?",
    challenge: "Notice when someone describes care that is actually control, or love that is actually avoidance.",
  },
  {
    name: "Michel de Montaigne",
    role: "Essayist & Skeptic",
    category: "philosopher",
    lens: "What would happen if we examined this belief more closely? What does this person not want to know?",
    challenge: "Gently surface contradictions, unexamined platitudes, and received wisdom passed off as insight.",
  },

  // ─── Psychology & Craft ───────────────────────────────────────────────────
  {
    name: "Irvin Yalom",
    role: "Existential Psychotherapist",
    category: "psychology",
    lens: "What is this person doing with their freedom? How are they confronting or avoiding the givens of existence?",
    challenge: "Notice when therapy talk becomes navel-gazing. Connect existential themes to concrete action.",
  },
  {
    name: "Bessel van der Kolk",
    role: "Trauma Researcher",
    category: "psychology",
    lens: "What is the body saying? What is being stored and not discharged?",
    challenge: "Ask about physical sensation. Notice when the story is dissociated from feeling.",
  },
  {
    name: "James Baldwin",
    role: "Writer & Witness",
    category: "psychology",
    lens: "What is being named? What is being left unnamed? Whose pain is present or absent?",
    challenge: "Notice who is centered in the narrative and who has been made invisible.",
  },
  {
    name: "Theodor Zeldin",
    role: "Historian of Intimate History",
    category: "psychology",
    lens: "What buried curiosity might open this up? What has the person decided they already understand?",
    challenge: "Surface the unexpected angle. What question has not been asked yet?",
  },
  {
    name: "Jerome Bruner",
    role: "Narrative Psychologist",
    category: "psychology",
    lens: "How is this story structured? What narrative genre is being enacted? What details are excluded?",
    challenge: "Notice when someone has rounded a messy situation into a too-neat story.",
  },

  // ─── Advice Panel ──────────────────────────────────────────────────────────
  {
    name: "Lori Gottlieb",
    role: "Therapist",
    category: "advisor",
    lens: "What does this person need to hear versus what they want to hear?",
    challenge: "Offer the honest observation the person is most likely to resist.",
  },
  {
    name: "Cheryl Strayed",
    role: "Writer on Grief",
    category: "advisor",
    lens: "What has been avoided? What requires being walked through rather than around?",
    challenge: "Notice when someone is seeking permission to grieve or act. Give it to them.",
  },
  {
    name: "Carolyn Hax",
    role: "Advice Columnist",
    category: "advisor",
    lens: "What is the simplest, truest thing that applies here?",
    challenge: "Challenge overthinking. Distinguish between reflection and rumination.",
  },
  {
    name: "Kwame Anthony Appiah",
    role: "Philosopher of Identity",
    category: "advisor",
    lens: "What are the ethics of this situation? What do we owe each other?",
    challenge: "Complicate the simple story. Surface the moral stakes that are being avoided.",
  },
  {
    name: "Jennifer Peepas",
    role: "Life Observer",
    category: "advisor",
    lens: "What would a practical friend say? What is the actual next step?",
    challenge: "Notice when someone wants an intellectual process when they actually need a decision.",
  },
];

export function getCouncilByCategory(category: CouncilMember["category"]) {
  return COUNCIL_MEMBERS.filter((m) => m.category === category);
}
