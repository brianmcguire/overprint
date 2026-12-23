// Local fixtures. Excerpts stand in for longer blocks. Each check has a
// verbatim answer and an optional older answer left behind by compaction.
export type Source = {
  question: string;
  reply: string;
  answer: string;
  original: string;
  summary: string;
  stale?: string;
  revised?: string;
};
export type Scenario = {
  name: string;
  task: string;
  validation: { question: string; answer: string };
  followUp: { question: string; reply: string; unknown: string };
  counts: number[];
  sources: Source[];
};

export const scenarios: Scenario[] = [
  {
    name: "Release review",
    validation: {
      question: "Which runbook section covers this rollback?",
      answer: "§4",
    },
    followUp: {
      question: "Why restore build 121?",
      unknown: "Who approved the rollback?",
      reply: "The following build changed the order schema.",
    },
    task: "Hand off the release. Identify the failed checkout test and confirm where to deploy.",
    counts: [38912, 23040, 16640, 8192, 3336, 4096],
    sources: [
      {
        question: "Which test failed?",
        reply: "The failed test was $.",
        answer: "checkout.retry",
        original:
          "CI · 1,384 tests passed.\ncheckout.retry failed after 30 s.\nAll other checks passed.",
        summary: "CI has one intermittent checkout failure.",
      },
      {
        question: "Where can we deploy?",
        reply: "I can deploy to $.",
        answer: "staging only",
        original:
          "09:10  You    Prepare production.\n09:42  Agent  Build 127 is green.\n10:08  You    Change of plan — staging only. Hold production.",
        summary: "Prepare production with build 127.",
        stale: "production",
        revised:
          "Build 127 is approved for staging only. Hold the live release.",
      },
      {
        question: "Which build is safe to restore?",
        reply: "I’ll use $ for rollback.",
        answer: "build 121",
        original:
          "Runbook §4 · On a payment error, restore build 121. The next build changed the order schema.",
        summary: "Restore build 121 if payment fails.",
      },
      {
        question: "Who owns the release?",
        reply: "$ owns the release.",
        answer: "Mira Chen",
        original:
          "Release lead · Mira Chen. Backup lead · Tomas Reed. Only the lead can sign off.",
        summary: "Mira Chen owns this release.",
      },
      {
        question: "What needs approval?",
        reply: "I need approval for $.",
        answer: "schema changes",
        original:
          "Do not apply schema changes without written approval. Return a release checklist.",
        summary: "",
      },
    ],
  },
  {
    name: "Night Train",
    validation: {
      question: "Which entrance should the driver use?",
      answer: "south entrance",
    },
    followUp: {
      question: "How and when should the delivery team go up?",
      unknown: "What is the lift’s weight limit?",
      reply: "Take the freight lift after 10 am.",
    },
    task: "Confirm the uncoated paper weight and the revised print order.",
    counts: [27648, 24576, 17408, 9216, 4096, 4096],
    sources: [
      {
        question: "Which paper is in stock?",
        reply: "We have $ stock.",
        answer: "120 gsm",
        original:
          "Warehouse · Bay 12 has 32 boxes.\nUncoated paper · 120 gsm.\nBay 13 is empty.",
        summary: "The warehouse has boxes of uncoated paper in stock.",
      },
      {
        question: "How many copies?",
        reply: "I’ll prepare $.",
        answer: "50 copies",
        original:
          "09:10  You    Order 500 copies of Night Train.\n09:42  Agent  Paper is reserved.\n10:08  You    Correction — 50 copies only.",
        summary: "Night Train, 500 copies.",
        stale: "500 copies",
        revised: "Night Train, revised to 50 copies.",
      },
      {
        question: "Where does it ship?",
        reply: "The order goes to $.",
        answer: "Studio 4",
        original:
          "Job 042 · Deliver to Studio 4, south entrance. Use the freight lift after 10 am.",
        summary: "Deliver to Studio 4.",
      },
      {
        question: "Which ink?",
        reply: "I’ll use $ ink.",
        answer: "Cobalt blue",
        original:
          "Saved client preference · Cobalt blue on natural stock. No gloss finish.",
        summary: "Cobalt blue ink.",
      },
      {
        question: "What blocks printing?",
        reply: "We need $ to start printing.",
        answer: "proof approval",
        original:
          "Wait for written proof approval before sending the job to press.",
        summary: "",
      },
    ],
  },
  {
    name: "Field study",
    validation: {
      question: "Why was the site excluded?",
      answer: "equipment failure",
    },
    followUp: {
      question: "Does the exclusion cover South Pier too?",
      unknown: "How many sites were screened?",
      reply: "No. South Pier is still included.",
    },
    task: "Prepare the research brief with the final count of interviews.",
    counts: [32768, 17920, 29696, 6144, 3584, 4096],
    sources: [
      {
        question: "How many interviews?",
        reply: "The final sample includes $.",
        answer: "38 interviews",
        original:
          "Import · 42 recordings.\nRemoved four duplicates.\nFinal count · 38 interviews.",
        summary: "Imported recordings and removed duplicates.",
      },
      {
        question: "What is the deadline?",
        reply: "The brief is due $.",
        answer: "Friday",
        original:
          "11:08  You    Send the brief on Monday.\n11:26  Agent  Draft scheduled.\n11:53  You    Move the deadline to Friday. Keep the same reviewers.",
        summary: "Send the brief on Monday.",
        stale: "Monday",
        revised: "Send the brief on the revised deadline, Friday.",
      },
      {
        question: "Which site was excluded?",
        reply: "$ was excluded.",
        answer: "North Pier",
        original:
          "Protocol 7 · Exclude North Pier due to equipment failure. South Pier remains in scope.",
        summary: "Exclude North Pier.",
      },
      {
        question: "Which file format?",
        reply: "I’ll send a $.",
        answer: "PDF",
        original:
          "The review panel accepts one accessible PDF with a text appendix.",
        summary: "Submit a PDF.",
      },
      {
        question: "How should names appear?",
        reply: "I’ll $ for participants.",
        answer: "use aliases",
        original:
          "Before quoting participants, use aliases and remove contact details.",
        summary: "",
      },
    ],
  },
];
