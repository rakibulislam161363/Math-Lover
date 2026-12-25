"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Check, Copy, LoaderCircle } from "lucide-react";
import {
  createEnrollment,
  createInvoice,
  getInvoices,
  getMyEnrollments,
  getMyPayments,
  getPaymentInstructions,
  submitPayment,
  type Invoice,
  type PaymentInstructions,
  type StudentPayment,
} from "@/api";
import { useGetMe } from "@/hooks/auth.hook";
import { formatClassLevel } from "@/lib/i18n";
import { getPublicBatch, type PublicBatch } from "@/lib/public-catalog";
import { useLanguage } from "@/providers/language.provider";

const subscribeToHydration = () => () => {};
const getClientHydration = () => true;
const getServerHydration = () => false;

type CheckoutDetails = {
  batch: PublicBatch;
  invoice: Invoice;
  instructions: PaymentInstructions;
  paymentPending: boolean;
};

function getErrorStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  if ("status" in error && typeof error.status === "number") {
    return error.status;
  }
  if (
    "response" in error &&
    typeof error.response === "object" &&
    error.response !== null &&
    "status" in error.response &&
    typeof error.response.status === "number"
  ) {
    return error.response.status;
  }
  return undefined;
}

function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = error.data;
    if (
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
    ) {
      return data.message;
    }
  }
  return error instanceof Error ? error.message : fallback;
}

function currentBillingMonth() {
  return new Date().toISOString().slice(0, 7);
}

function formatAmount(value: number | string, language: "bn" | "en") {
  return Number(value).toLocaleString(language === "bn" ? "bn-BD" : "en-BD");
}

function CheckoutLoading({ message }: { message: string }) {
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-8 sm:px-8 sm:py-12">
      <div aria-busy="true">
        <div role="status" aria-live="polite" className="sr-only">
          {message}
        </div>
        <header className="relative mb-7">
          <div className="space-y-3">
            <span className="block h-3 w-28 animate-pulse rounded-full bg-cyan-300/20" />
            <span className="block h-9 w-3/4 max-w-md animate-pulse rounded-lg bg-white/10 sm:h-10" />
            <div className="max-w-2xl space-y-2 pt-1">
              <span className="block h-3 w-full animate-pulse rounded-full bg-white/[0.07]" />
              <span className="block h-3 w-4/5 animate-pulse rounded-full bg-white/[0.07]" />
            </div>
          </div>
          <span
            aria-hidden="true"
            className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border border-sky-300/20 bg-[#07152d]/80"
          >
            <LoaderCircle
              className="h-5 w-5 animate-spin text-sky-300"
              strokeWidth={2.5}
            />
          </span>
        </header>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section
            aria-hidden="true"
            className="space-y-5 rounded-2xl border border-[#183c72] bg-gradient-to-br from-[#0a1934] to-[#061126] p-5 sm:p-6"
          >
            <span className="block h-5 w-36 animate-pulse rounded bg-white/10" />
            <div className="space-y-2">
              <span className="block h-6 w-3/4 animate-pulse rounded bg-white/10" />
              <span className="block h-3 w-1/2 animate-pulse rounded-full bg-white/[0.07]" />
            </div>
            <div className="border-t border-white/10 pt-5">
              <span className="block h-3 w-24 animate-pulse rounded-full bg-white/[0.07]" />
              <span className="mt-2 block h-9 w-44 animate-pulse rounded-lg bg-white/10" />
            </div>
          </section>

          <section
            aria-hidden="true"
            className="space-y-4 rounded-2xl border border-[#183c72] bg-[#061126]/90 p-5 sm:p-6"
          >
            <span className="block h-5 w-32 animate-pulse rounded bg-white/10" />
            <span className="block h-3 w-full animate-pulse rounded-full bg-white/[0.07]" />
            <span className="block h-12 w-full animate-pulse rounded-xl border border-pink-400/10 bg-pink-400/5" />
            <span className="block h-3 w-28 animate-pulse rounded-full bg-sky-300/15" />
          </section>
        </div>

        <section
          aria-hidden="true"
          className="mt-5 space-y-4 rounded-2xl border border-[#183c72] bg-[#061126]/90 p-5 sm:p-6"
        >
          <span className="block h-5 w-40 animate-pulse rounded bg-white/10" />
          <span className="block h-3 w-2/3 animate-pulse rounded-full bg-white/[0.07]" />
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1].map((field) => (
              <span
                key={field}
                className="block h-12 animate-pulse rounded-xl border border-white/10 bg-[#08152d]"
              />
            ))}
          </div>
          <span className="block h-12 animate-pulse rounded-full bg-blue-500/25" />
        </section>
      </div>
    </main>
  );
}

export default function BatchCheckout({ batchId }: { batchId: string }) {
  const { language, t } = useLanguage();
  const router = useRouter();
  const { data: currentUser, isPending: isCheckingUser, isError, error } = useGetMe();
  const isMounted = useSyncExternalStore(
    subscribeToHydration,
    getClientHydration,
    getServerHydration,
  );
  const [details, setDetails] = useState<CheckoutDetails | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"copied" | "error" | null>(
    null,
  );
  const [retryCount, setRetryCount] = useState(0);
  const checkoutRequest = useRef<{
    key: string;
    promise: Promise<CheckoutDetails>;
  } | null>(null);

  useEffect(() => {
    if (!isCheckingUser && isError && getErrorStatus(error) === 401) {
      const returnTo = `/checkout/${encodeURIComponent(batchId)}`;
      router.replace(`/login?redirect=${encodeURIComponent(returnTo)}`);
    }
  }, [batchId, error, isCheckingUser, isError, router]);

  useEffect(() => {
    if (
      isCheckingUser ||
      isError ||
      currentUser?.data.user.role !== "STUDENT"
    ) {
      return;
    }

    const requestKey = `${batchId}:${retryCount}`;
    if (checkoutRequest.current?.key !== requestKey) {
      const promise = (async (): Promise<CheckoutDetails> => {
        const [batch, enrollments] = await Promise.all([
          getPublicBatch(batchId),
          getMyEnrollments(),
        ]);
        let enrollment = enrollments.find(
          (item) => item.batchId === batchId,
        );

        if (enrollment && !["PENDING", "ACTIVE"].includes(enrollment.status)) {
          throw new Error(
            "You already have an enrollment for this batch. Please contact Math Lover for help.",
          );
        }

        if (!enrollment) {
          enrollment = await createEnrollment(batchId);
        }

        const month = currentBillingMonth();
        const invoices = await getInvoices(enrollment.id);
        let invoice = invoices.find((item) =>
          item.billingMonth.startsWith(month),
        );

        if (invoice?.status === "CANCELLED") {
          throw new Error(
            "The invoice for this month has been cancelled. Please contact Math Lover for help.",
          );
        }
        if (!invoice) {
          invoice = await createInvoice(enrollment.id, month);
        }

        const [instructions, payments] = await Promise.all([
          getPaymentInstructions(),
          getMyPayments(),
        ]);
        const paymentPending = payments.some(
          (payment: StudentPayment) =>
            payment.status === "PENDING" &&
            payment.allocations.some(
              (allocation) => allocation.invoice.id === invoice.id,
            ),
        );

        return { batch, invoice, instructions, paymentPending };
      })();
      checkoutRequest.current = { key: requestKey, promise };
    }

    const request = checkoutRequest.current.promise;
    let cancelled = false;
    void request
      .then((checkoutDetails) => {
        if (!cancelled) {
          setDetails(checkoutDetails);
          setStatus("ready");
        }
      })
      .catch((checkoutError: unknown) => {
        if (!cancelled) {
          setErrorMessage(
            getErrorMessage(checkoutError, "Could not prepare checkout."),
          );
          setStatus("error");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [batchId, currentUser, isError, isCheckingUser, retryCount]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!details) return;

    setPaymentError("");
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);

    try {
      await submitPayment({
        invoiceId: details.invoice.id,
        senderNumber: String(formData.get("senderNumber") ?? ""),
        transactionId: String(formData.get("transactionId") ?? ""),
      });
      setPaymentSubmitted(true);
    } catch (submitError) {
      setPaymentError(
        getErrorMessage(submitError, "Could not submit your payment."),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCopyPaymentNumber(number: string) {
    try {
      await navigator.clipboard.writeText(number);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  }

  if (!isMounted) {
    return <CheckoutLoading message="Loading checkout..." />;
  }

  if (isCheckingUser || (isError && getErrorStatus(error) === 401)) {
    return <CheckoutLoading message={t("Checking your account...")} />;
  }

  if (isError) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-8">
        <p role="alert" className="rounded-2xl border border-rose-300/20 bg-rose-300/5 px-5 py-4 text-rose-200">
          {getErrorMessage(error, "Could not verify your account.")}
        </p>
      </main>
    );
  }

  if (currentUser?.data.user.role !== "STUDENT") {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-8">
        <p role="alert" className="rounded-2xl border border-rose-300/20 bg-rose-300/5 px-5 py-4 text-rose-200">
          {t("Only student accounts can enroll in a batch.")}
        </p>
      </main>
    );
  }

  if (status === "loading") {
    return <CheckoutLoading message={t("Preparing your invoice...")} />;
  }

  if (status === "error" || !details) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-8">
        <p role="alert" className="rounded-2xl border border-rose-300/20 bg-rose-300/5 px-5 py-4 text-rose-200">
          {t(errorMessage || "Could not prepare checkout.")}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              checkoutRequest.current = null;
              setStatus("loading");
              setErrorMessage("");
              setRetryCount((count) => count + 1);
            }}
            className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            {t("Try again")}
          </button>
          <Link
            href={`/batches/${encodeURIComponent(batchId)}`}
            className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            {t("Back to batch details")}
          </Link>
        </div>
      </main>
    );
  }

  const invoicePaid = details.invoice.status === "PAID";
  const paymentNumber = details.instructions.praNumber;
  const canSubmitPayment =
    details.instructions.configured &&
    !invoicePaid &&
    !details.paymentPending &&
    !paymentSubmitted;

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-8 sm:px-8 sm:py-12">
      <header className="mb-7">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-300">
          {t("Enrollment and payment")}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          {t("Complete your enrollment")}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
          {t("Review your selected batch, then submit your bKash payment details.")}
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="rounded-2xl border border-[#183c72] bg-gradient-to-br from-[#0a1934] to-[#061126] p-5 sm:p-6">
          <h2 className="text-lg font-bold text-white">{t("Selected batch")}</h2>
          <p className="mt-4 text-xl font-bold text-white">{details.batch.title}</p>
          <p className="mt-1 text-sm text-slate-400">
            {details.batch.course?.title}
            {details.batch.course?.classLevel
              ? ` · ${formatClassLevel(details.batch.course.classLevel, language)}`
              : ""}
          </p>
          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="text-xs text-slate-400">{t("Payment amount")}</p>
            <p className="mt-1 text-3xl font-extrabold text-white">
              ৳{formatAmount(details.invoice.amount, language)}
              <span className="ml-1 text-sm font-normal text-slate-400">
                {t("/ month")}
              </span>
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-[#183c72] bg-[#061126]/90 p-5 sm:p-6">
          <h2 className="text-lg font-bold text-white">{t("Pay with bKash")}</h2>
          {details.instructions.configured && paymentNumber ? (
            <>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                {t("Send the payment to this bKash number.")}
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-pink-400/20 bg-pink-400/5 px-4 py-3">
                <p className="text-lg font-bold tracking-wide text-pink-200">
                  {paymentNumber}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopyPaymentNumber(paymentNumber)}
                  className="inline-flex items-center gap-2 rounded-lg border border-pink-300/20 px-3 py-2 text-sm font-semibold text-pink-100 transition hover:bg-pink-300/10"
                >
                  {copyStatus === "copied" ? (
                    <Check aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Copy aria-hidden="true" className="h-4 w-4" />
                  )}
                  {t(copyStatus === "copied" ? "Copied!" : "Copy number")}
                </button>
                {copyStatus && (
                  <p
                    role="status"
                    className={`w-full text-xs ${
                      copyStatus === "error"
                        ? "text-rose-200"
                        : "text-emerald-200"
                    }`}
                  >
                    {t(
                      copyStatus === "copied"
                        ? "Copied!"
                        : "Could not copy. Please copy the number manually.",
                    )}
                  </p>
                )}
              </div>
              {details.instructions.qrCodeUrl && (
                <a
                  href={details.instructions.qrCodeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex text-sm font-semibold text-sky-300 underline underline-offset-4 hover:text-sky-200"
                >
                  {t("View bKash QR code")}
                </a>
              )}
            </>
          ) : (
            <p role="status" className="mt-3 rounded-xl border border-amber-300/20 bg-amber-300/5 px-4 py-3 text-sm leading-6 text-amber-100">
              {t("Payment instructions are not configured. Please contact Math Lover.")}
            </p>
          )}
        </section>
      </div>

      <section className="mt-5 rounded-2xl border border-[#183c72] bg-[#061126]/90 p-5 sm:p-6">
        {invoicePaid ? (
          <p role="status" className="text-sm font-semibold text-emerald-300">
            {t("This invoice is already paid.")}
          </p>
        ) : details.paymentPending || paymentSubmitted ? (
          <p role="status" className="text-sm leading-6 text-emerald-200">
            {t("Your payment is awaiting verification. Do not submit another payment for this invoice.")}
          </p>
        ) : (
          <>
            <h2 className="text-lg font-bold text-white">{t("Submit payment details")}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              {t("After sending the fee, enter the sender number and transaction ID.")}
            </p>
            <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
              <label className="text-sm font-medium text-slate-200">
                {t("Sender bKash number")}
                <input
                  name="senderNumber"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  pattern="01[3-9][0-9]{8}"
                  maxLength={11}
                  required
                  placeholder="01XXXXXXXXX"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#08152d] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400"
                />
              </label>
              <label className="text-sm font-medium text-slate-200">
                {t("Transaction ID (TrxID)")}
                <input
                  name="transactionId"
                  type="text"
                  autoComplete="off"
                  minLength={5}
                  maxLength={64}
                  pattern="[A-Za-z0-9]+"
                  required
                  placeholder={t("Enter your transaction ID")}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#08152d] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400"
                />
              </label>
              {paymentError && (
                <p role="alert" className="rounded-xl border border-rose-300/20 bg-rose-300/5 px-4 py-3 text-sm text-rose-200 sm:col-span-2">
                  {t(paymentError)}
                </p>
              )}
              <button
                type="submit"
                disabled={!canSubmitPayment || isSubmitting}
                className="rounded-full bg-[#2879ec] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#4690f5] disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2"
              >
                {isSubmitting
                  ? t("Submitting payment...")
                  : t("Submit payment for verification")}
              </button>
            </form>
          </>
        )}
      </section>

      <Link
        href={`/batches/${encodeURIComponent(batchId)}`}
        className="mt-5 inline-flex text-sm font-semibold text-slate-300 transition-colors hover:text-white"
      >
        {t("Back to batch details")}
      </Link>
    </main>
  );
}
