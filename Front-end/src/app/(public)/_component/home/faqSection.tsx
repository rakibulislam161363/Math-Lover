"use client";

import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/providers/language.provider";

const faqCategories = [
  {
    title: "General Questions",
    questions: [
      {
        question: "What is MathLover?",
        answer:
          "MathLover is a Mathematics learning platform for students in Classes 6–10.",
      },
      {
        question: "Which classes have courses?",
        answer:
          "Mathematics courses are available for Classes 6, 7, 8, 9, and 10.",
      },
      {
        question: "How do I enroll?",
        answer:
          "Register an account, choose your course and an active batch, then follow the enrollment and payment steps shown.",
      },
    ],
  },
  {
    title: "Enrollment & Batch",
    questions: [
      {
        question: "How do I choose a batch?",
        answer:
          "Visit the Batches page, select your class, and compare open batches by schedule and monthly fee before choosing one.",
      },
      {
        question: "Can I move from one batch to another?",
        answer:
          "Batch changes depend on availability and approval. Contact the MathLover team to request a change.",
      },
      {
        question: "What happens when a batch is closed?",
        answer:
          "You may no longer be able to join that batch. Check the Batches page for another active batch or contact MathLover for guidance.",
      },
    ],
  },
  {
    title: "Payment",
    questions: [
      {
        question: "How do I pay the monthly fee?",
        answer:
          "Monthly fees are listed in each batch’s details. Follow the payment instructions provided during enrollment.",
      },
      {
        question: "How do I submit my bKash Transaction ID?",
        answer:
          "After paying with bKash, submit the Transaction ID using the payment instructions provided for your enrollment. Keep the transaction details until your payment is confirmed.",
      },
      {
        question: "What should I do if my payment is pending?",
        answer:
          "A pending payment may still be under review. Keep your transaction details and contact the MathLover team if the status does not update. Check before paying again.",
      },
      {
        question: "What should I do if my payment fails?",
        answer:
          "Check your payment details and account balance. If money was deducted, do not pay again; contact the MathLover team with your Transaction ID. Otherwise, retry using the displayed instructions.",
      },
    ],
  },
  {
    title: "Classes & Learning",
    questions: [
      {
        question: "How do I join a live class?",
        answer:
          "Sign in and open your enrolled course or batch to check its schedule and live-class link. If you cannot find the link, check the batch details or contact the MathLover team.",
      },
      {
        question: "How long can I watch recorded classes?",
        answer:
          "Recording availability may vary by course or batch. Check your enrolled course for available recordings and access details.",
      },
      {
        question: "How do I use quizzes and assignments?",
        answer:
          "Open your enrolled course and select the quiz or assignment. Read the activity instructions and submit your work as directed.",
      },
      {
        question: "What if I miss a class?",
        answer:
          "Check your course for a recording or class materials. If none are available, contact your instructor or the MathLover team and follow the batch schedule for the next class.",
      },
    ],
  },
];

export default function FAQSection() {
  const { t } = useLanguage();

  return (
    <section
      aria-labelledby="faq-title"
      className="scroll-reveal mx-auto mb-14 mt-12 w-full max-w-[1180px] px-5 sm:px-8 lg:px-10"
      data-scroll-reveal
    >
      <div className="mb-6 max-w-2xl">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-300">
          {t("FAQ")}
        </p>
        <h2
          id="faq-title"
          className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
        >
          {t("Frequently Asked Questions")}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          {t("Find answers about courses, enrollment, payments, and classes.")}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {faqCategories.map(({ title, questions }) => (
          <section
            key={title}
            aria-label={t(title)}
            className="rounded-2xl border border-[#173761] bg-[#06101f]/80 p-4 sm:p-5"
          >
            <h3 className="mb-3 text-sm font-bold text-cyan-200">
              {t(title)}
            </h3>
            <div className="space-y-2">
              {questions.map(({ question, answer }) => (
                <details
                  key={question}
                  className="group rounded-xl border border-white/10 bg-white/[0.025] px-4 transition-colors open:border-cyan-300/25 open:bg-cyan-300/[0.04]"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-medium text-slate-100 [&::-webkit-details-marker]:hidden">
                    <span>{t(question)}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-cyan-300 transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <p className="pb-3 pr-7 text-sm leading-6 text-slate-400">
                    {t(answer)}
                  </p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
