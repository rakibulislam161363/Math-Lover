"use client";

import { FormEvent, useState } from "react";
import { LoaderCircle, MessageCircle, Send, UserRound } from "lucide-react";
import { useSubmitContactMessage } from "@/hooks/contact.hook";
import { useLanguage } from "@/providers/language.provider";

const initialForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

function getErrorMessage(error: Error) {
  if (
    "data" in error &&
    error.data !== null &&
    typeof error.data === "object" &&
    "message" in error.data &&
    typeof error.data.message === "string"
  ) {
    return error.data.message;
  }

  return error.message;
}

export default function ContactFormSection() {
  const { t } = useLanguage();
  const [form, setForm] = useState(initialForm);
  const mutation = useSubmitContactMessage();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutation.mutate(form, {
      onSuccess: () => setForm(initialForm),
    });
  };

  const inputClassName =
    "mt-1.5 h-8 w-full rounded-md border border-[#173761] bg-[#050f20] px-2.5 text-[10px] text-white outline-none placeholder:text-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40";

  return (
    <section
      id="contact-form"
      aria-labelledby="contact-form-title"
      className="rounded-xl border border-[#173761] bg-[#071426] p-3 sm:p-4"
    >
      <div className="flex items-center gap-2">
        <Send aria-hidden="true" className="h-5 w-5 text-[#3785f7]" />
        <div>
          <h2
            id="contact-form-title"
            className="text-sm font-bold text-white sm:text-base"
          >
            {t("Send Us a Message")}
          </h2>
          <p className="text-[9px] text-slate-300 sm:text-[10px]">
            {t("Fill out the form below and we'll get back to you shortly.")}
          </p>
        </div>
      </div>

      <form className="mt-3 grid gap-x-3 gap-y-2 sm:grid-cols-2" onSubmit={handleSubmit}>
        <label className="text-[9px] font-semibold text-slate-200 sm:text-[10px]">
          {t("Your Name")} <span className="text-red-400">*</span>
          <span className="relative block">
            <UserRound
              aria-hidden="true"
              className="absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400"
            />
            <input
              autoComplete="name"
              className={`${inputClassName} pl-7`}
              maxLength={100}
              minLength={2}
              name="name"
              onChange={(event) => {
                mutation.reset();
                setForm((current) => ({ ...current, name: event.target.value }));
              }}
              placeholder={t("Enter your name")}
              required
              value={form.name}
            />
          </span>
        </label>

        <label className="text-[9px] font-semibold text-slate-200 sm:text-[10px]">
          {t("Your Email")} <span className="text-red-400">*</span>
          <input
            autoComplete="email"
            className={inputClassName}
            maxLength={254}
            name="email"
            onChange={(event) => {
              mutation.reset();
              setForm((current) => ({ ...current, email: event.target.value }));
            }}
            placeholder={t("Enter your email")}
            required
            type="email"
            value={form.email}
          />
        </label>

        <label className="text-[9px] font-semibold text-slate-200 sm:text-[10px]">
          {t("Subject")} <span className="text-red-400">*</span>
          <select
            className={`${inputClassName} appearance-none`}
            name="subject"
            onChange={(event) => {
              mutation.reset();
              setForm((current) => ({ ...current, subject: event.target.value }));
            }}
            required
            value={form.subject}
          >
            <option disabled value="">
              {t("Select a subject")}
            </option>
            <option value="General inquiry">{t("General inquiry")}</option>
            <option value="Courses and admissions">
              {t("Courses and admissions")}
            </option>
            <option value="Technical support">{t("Technical support")}</option>
            <option value="Other">{t("Other")}</option>
          </select>
        </label>

        <label className="text-[9px] font-semibold text-slate-200 sm:text-[10px] sm:row-span-2">
          {t("Message")} <span className="text-red-400">*</span>
          <span className="relative block">
            <MessageCircle
              aria-hidden="true"
              className="absolute left-2 top-2 h-3 w-3 text-slate-400"
            />
            <textarea
              className="mt-1.5 min-h-[72px] w-full resize-y rounded-md border border-[#173761] bg-[#050f20] py-2 pl-7 pr-2.5 text-[10px] text-white outline-none placeholder:text-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40"
              maxLength={5000}
              minLength={10}
              name="message"
              onChange={(event) => {
                mutation.reset();
                setForm((current) => ({
                  ...current,
                  message: event.target.value,
                }));
              }}
              placeholder={t("Write your message...")}
              required
              value={form.message}
            />
          </span>
        </label>

        <button
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#1264f5] px-3 text-[10px] font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-65 sm:col-span-2"
          disabled={mutation.isPending}
          type="submit"
        >
          {mutation.isPending ? (
            <LoaderCircle aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Send aria-hidden="true" className="h-3 w-3" />
          )}
          {mutation.isPending ? t("Sending...") : t("Send Message")}
        </button>
      </form>

      <div aria-live="polite" className="mt-2 text-[10px]">
        {mutation.isSuccess && (
          <p className="text-emerald-300" role="status">
            {t("Your message has been sent. We'll be in touch soon.")}
          </p>
        )}
        {mutation.isError && (
          <p className="text-red-300" role="alert">
            {getErrorMessage(mutation.error) ||
              t("Could not send your message. Please try again.")}
          </p>
        )}
      </div>
    </section>
  );
}
