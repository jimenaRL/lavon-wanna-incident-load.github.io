"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./InvoiceGenerator.module.css";

const DEFAULT_INVOICE_NUMBER = "INV-0043";
const INVOICE_STORAGE_KEY = "crumb-and-co-next-invoice-number";
const PDFMAKE_URL =
  "https://cdn.jsdelivr.net/npm/pdfmake@0.3.14/build/pdfmake.min.js";
const PDFMAKE_INTEGRITY =
  "sha384-cBs99oVmpAk4AiRofg7YMpyFITGSJaVZ9HzRYyTS8sqEEF56hKBVjp3s+VxXh8GD";
const VFS_FONTS_URL =
  "https://cdn.jsdelivr.net/npm/pdfmake@0.3.14/build/vfs_fonts.js";
const VFS_FONTS_INTEGRITY =
  "sha384-9S7Ilxk6Bury0z1E97Cu5/6L5cbtrw+G107/510IFVp+yr3HL03mhYwvDqMVryit";

let pdfMakePromise;

function loadScript(src, integrity) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.integrity = integrity;
    script.crossOrigin = "anonymous";
    script.referrerPolicy = "no-referrer";
    script.async = true;
    script.onload = resolve;
    script.onerror = () =>
      reject(new Error(`Could not load the PDF library from ${src}.`));
    document.head.appendChild(script);
  });
}

function ensurePdfMake() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("PDF generation requires a browser."));
  }

  if (window.pdfMake) {
    return Promise.resolve(window.pdfMake);
  }

  if (!pdfMakePromise) {
    pdfMakePromise = loadScript(PDFMAKE_URL, PDFMAKE_INTEGRITY)
      .then(() => loadScript(VFS_FONTS_URL, VFS_FONTS_INTEGRITY))
      .then(() => {
        if (!window.pdfMake) {
          throw new Error("The PDF library did not initialize.");
        }
        return window.pdfMake;
      })
      .catch((error) => {
        pdfMakePromise = null;
        throw error;
      });
  }

  return pdfMakePromise;
}

function parseDecimal(value) {
  const normalized = value.trim();

  if (!normalized) {
    return { coefficient: 0n, scale: 1n };
  }

  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) {
    return null;
  }

  const [whole = "0", fraction = ""] = normalized.split(".");
  const coefficient = BigInt(`${whole || "0"}${fraction}`);

  return {
    coefficient,
    scale: 10n ** BigInt(fraction.length),
  };
}

function roundRatio(numerator, denominator) {
  if (numerator <= 0n || denominator <= 0n) {
    return 0n;
  }

  return (numerator * 2n + denominator) / (denominator * 2n);
}

function lineAmountInCents(quantity, unitPrice) {
  const quantityDecimal = parseDecimal(quantity);
  const unitPriceDecimal = parseDecimal(unitPrice);

  if (!quantityDecimal || !unitPriceDecimal) {
    return 0n;
  }

  return roundRatio(
    quantityDecimal.coefficient *
      unitPriceDecimal.coefficient *
      100n,
    quantityDecimal.scale * unitPriceDecimal.scale,
  );
}

function unitPriceInCents(unitPrice) {
  const unitPriceDecimal = parseDecimal(unitPrice);

  if (!unitPriceDecimal) {
    return 0n;
  }

  return roundRatio(
    unitPriceDecimal.coefficient * 100n,
    unitPriceDecimal.scale,
  );
}

function taxInCents(subtotalInCents, taxRate) {
  const taxRateDecimal = parseDecimal(taxRate);

  if (!taxRateDecimal) {
    return 0n;
  }

  return roundRatio(
    subtotalInCents * taxRateDecimal.coefficient,
    taxRateDecimal.scale * 100n,
  );
}

function calculateTotals(items, taxRate) {
  const subtotalInCents = items.reduce(
    (subtotal, item) =>
      subtotal + lineAmountInCents(item.quantity, item.unitPrice),
    0n,
  );
  const taxInCentsValue = taxInCents(subtotalInCents, taxRate);

  return {
    subtotalInCents,
    taxInCents: taxInCentsValue,
    totalInCents: subtotalInCents + taxInCentsValue,
  };
}

function formatCents(cents) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(cents) / 100);
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function datePlusDays(dateString, days) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return formatDateInput(date);
}

function dateForPdf(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return formatDate(new Date(year, month - 1, day));
}

function safePdfFileName(invoiceNumber) {
  const safeName = invoiceNumber
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "-");

  return `${safeName || "invoice"}.pdf`;
}

function buildPdfDefinition({
  clientName,
  clientAddress,
  invoiceNumber,
  issueDate,
  dueDate,
  items,
  taxRate,
  paymentTerms,
  subtotalInCents,
  taxInCents,
  totalInCents,
}) {
  const itemRows = items.map((item) => {
    const lineAmount = lineAmountInCents(item.quantity, item.unitPrice);

    return [
      item.description.trim(),
      { text: item.quantity.trim(), alignment: "right" },
      {
        text: formatCents(unitPriceInCents(item.unitPrice)),
        alignment: "right",
      },
      { text: formatCents(lineAmount), alignment: "right" },
    ];
  });

  return {
    pageSize: "A4",
    pageMargins: [48, 48, 48, 48],
    defaultStyle: {
      fontSize: 10,
      color: "#2d251f",
    },
    styles: {
      business: {
        fontSize: 11,
        bold: true,
        margin: [0, 0, 0, 18],
      },
      heading: {
        fontSize: 28,
        bold: true,
        margin: [0, 0, 0, 24],
      },
      label: {
        fontSize: 9,
        bold: true,
        color: "#6b6058",
        margin: [0, 0, 0, 4],
      },
      clientName: {
        fontSize: 13,
        bold: true,
        margin: [0, 0, 0, 4],
      },
      tableHeader: {
        bold: true,
        color: "#ffffff",
        fillColor: "#2d251f",
      },
      totalLabel: {
        bold: true,
      },
      totalValue: {
        bold: true,
        fontSize: 12,
      },
      paymentTerms: {
        margin: [0, 28, 0, 0],
      },
    },
    content: [
      { text: "Crumb & Co · 14 Elm Street", style: "business" },
      { text: "INVOICE", style: "heading" },
      {
        columns: [
          [
            { text: "Bill to", style: "label" },
            { text: clientName.trim(), style: "clientName" },
            { text: clientAddress.trim() },
          ],
          {
            text: [
              { text: "Invoice number\n", style: "label" },
              { text: `${invoiceNumber.trim()}\n\n`, bold: true },
              { text: "Issue date\n", style: "label" },
              { text: `${dateForPdf(issueDate)}\n\n`, bold: true },
              { text: "Due date\n", style: "label" },
              { text: dateForPdf(dueDate), bold: true },
            ],
            alignment: "right",
          },
        ],
        columnGap: 24,
        margin: [0, 0, 0, 24],
      },
      {
        table: {
          headerRows: 1,
          widths: ["*", 48, 72, 72],
          body: [
            [
              { text: "Description", style: "tableHeader" },
              { text: "Qty", style: "tableHeader", alignment: "right" },
              { text: "Unit price", style: "tableHeader", alignment: "right" },
              { text: "Amount", style: "tableHeader", alignment: "right" },
            ],
            ...itemRows,
          ],
        },
        layout: {
          paddingLeft: () => 6,
          paddingRight: () => 6,
          paddingTop: () => 7,
          paddingBottom: () => 7,
        },
        keepWithHeaderRows: 1,
      },
      {
        table: {
          widths: ["*", 72],
          body: [
            [
              { text: "Subtotal", style: "totalLabel" },
              { text: formatCents(subtotalInCents), alignment: "right" },
            ],
            [
              { text: `Tax (${taxRate.trim()}%)`, style: "totalLabel" },
              { text: formatCents(taxInCents), alignment: "right" },
            ],
            [
              { text: "Total", style: "totalValue" },
              {
                text: formatCents(totalInCents),
                alignment: "right",
                style: "totalValue",
              },
            ],
          ],
        },
        layout: "noBorders",
        margin: [0, 16, 0, 0],
      },
      {
        text: [
          { text: "Payment terms\n", style: "label" },
          { text: paymentTerms.trim() },
        ],
        style: "paymentTerms",
      },
    ],
  };
}

export function InvoiceGenerator() {
  const nextItemId = useRef(2);
  const [clientName, setClientName] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState(DEFAULT_INVOICE_NUMBER);
  const [issueDate, setIssueDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [items, setItems] = useState([
    { id: 1, description: "", quantity: "1", unitPrice: "" },
  ]);
  const [taxRate, setTaxRate] = useState("8");
  const [paymentTerms, setPaymentTerms] = useState(
    "Pay by bank transfer within 14 days",
  );
  const [pdfStatus, setPdfStatus] = useState("loading");
  const [pdfMessage, setPdfMessage] = useState("");
  const [storageMessage, setStorageMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    queueMicrotask(() => {
      if (!isMounted) {
        return;
      }

      const today = formatDateInput(new Date());
      setIssueDate(today);
      setDueDate(datePlusDays(today, 14));

      try {
        const storedInvoiceNumber = window.localStorage.getItem(
          INVOICE_STORAGE_KEY,
        );
        if (storedInvoiceNumber) {
          setInvoiceNumber(storedInvoiceNumber);
        }
      } catch {
        setStorageMessage(
          "Browser storage is unavailable. The invoice number will not persist.",
        );
      }
    });

    ensurePdfMake()
      .then(() => {
        if (isMounted) {
          setPdfStatus("ready");
        }
      })
      .catch(() => {
        if (isMounted) {
          setPdfStatus("error");
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const totals = useMemo(
    () => calculateTotals(items, taxRate),
    [items, taxRate],
  );

  function updateItem(id, field, value) {
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
  }

  function addItem() {
    setItems((currentItems) => [
      ...currentItems,
      {
        id: nextItemId.current++,
        description: "",
        quantity: "1",
        unitPrice: "",
      },
    ]);
  }

  function removeItem(id) {
    setItems((currentItems) =>
      currentItems.length > 1
        ? currentItems.filter((item) => item.id !== id)
        : currentItems,
    );
  }

  function handleIssueDateChange(value) {
    setIssueDate(value);
    if (value) {
      setDueDate(datePlusDays(value, 14));
    }
  }

  function persistNextInvoiceNumber() {
    const match = /^INV-(\d{4,})$/.exec(invoiceNumber.trim());

    if (!match) {
      return;
    }

    try {
      const sequence = Number(match[1]);
      if (!Number.isSafeInteger(sequence)) {
        throw new Error("Invoice sequence is too large.");
      }
      window.localStorage.setItem(
        INVOICE_STORAGE_KEY,
        `INV-${String(sequence + 1).padStart(4, "0")}`,
      );
    } catch {
      setStorageMessage(
        "The next invoice number could not be saved in browser storage.",
      );
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setPdfMessage("");

    try {
      const pdfMake = await ensurePdfMake();
      const definition = buildPdfDefinition({
        clientName,
        clientAddress,
        invoiceNumber,
        issueDate,
        dueDate,
        items,
        taxRate,
        paymentTerms,
        subtotalInCents: totals.subtotalInCents,
        taxInCents: totals.taxInCents,
        totalInCents: totals.totalInCents,
      });

      pdfMake.createPdf(definition).download(safePdfFileName(invoiceNumber));
      persistNextInvoiceNumber();
      setPdfMessage(`Downloaded ${safePdfFileName(invoiceNumber)}.`);
    } catch {
      setPdfMessage(
        "The PDF could not be created. Check the form and try again.",
      );
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.introduction}>
          <p className={styles.eyebrow}>Catering orders</p>
          <h1>Invoice generator</h1>
          <p>
            Create a catering invoice in your browser. Client details and
            invoice values stay on this device.
          </p>
        </header>

        <form className={styles.form} onSubmit={handleSubmit}>
          <section className={styles.formSection} aria-labelledby="client-heading">
            <h2 id="client-heading">Client</h2>
            <div className={styles.fieldGrid}>
              <label className={styles.field}>
                <span>Client name</span>
                <input
                  type="text"
                  name="clientName"
                  autoComplete="name"
                  value={clientName}
                  onChange={(event) => setClientName(event.target.value)}
                  required
                />
              </label>
              <label className={styles.field}>
                <span>Client address</span>
                <textarea
                  name="clientAddress"
                  autoComplete="street-address"
                  value={clientAddress}
                  onChange={(event) => setClientAddress(event.target.value)}
                  rows="3"
                  required
                />
              </label>
            </div>
          </section>

          <section
            className={styles.formSection}
            aria-labelledby="invoice-details-heading"
          >
            <h2 id="invoice-details-heading">Invoice details</h2>
            <div className={styles.fieldGrid}>
              <label className={styles.field}>
                <span>Invoice number</span>
                <input
                  type="text"
                  name="invoiceNumber"
                  pattern="INV-[0-9]{4,}"
                  value={invoiceNumber}
                  onChange={(event) => setInvoiceNumber(event.target.value)}
                  required
                />
              </label>
              <label className={styles.field}>
                <span>Issue date</span>
                <input
                  type="date"
                  name="issueDate"
                  value={issueDate}
                  onChange={(event) =>
                    handleIssueDateChange(event.target.value)
                  }
                  required
                />
              </label>
              <label className={styles.field}>
                <span>Due date</span>
                <input
                  type="date"
                  name="dueDate"
                  min={issueDate}
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                  required
                />
              </label>
            </div>
          </section>

          <section
            className={styles.formSection}
            aria-labelledby="line-items-heading"
          >
            <div className={styles.sectionHeading}>
              <h2 id="line-items-heading">Line items</h2>
              <button
                className={styles.secondaryButton}
                type="button"
                onClick={addItem}
              >
                Add line item
              </button>
            </div>

            <div className={styles.lineItems}>
              {items.map((item) => (
                <div className={styles.lineItem} key={item.id}>
                  <label className={`${styles.field} ${styles.descriptionField}`}>
                    <span>Description</span>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(event) =>
                        updateItem(item.id, "description", event.target.value)
                      }
                      required
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Quantity</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      value={item.quantity}
                      onChange={(event) =>
                        updateItem(item.id, "quantity", event.target.value)
                      }
                      required
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Unit price</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(event) =>
                        updateItem(item.id, "unitPrice", event.target.value)
                      }
                      required
                    />
                  </label>
                  <button
                    className={styles.removeButton}
                    type="button"
                    aria-label={`Remove line item ${item.description || items.indexOf(item) + 1}`}
                    disabled={items.length === 1}
                    onClick={() => removeItem(item.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section
            className={styles.formSection}
            aria-labelledby="payment-heading"
          >
            <h2 id="payment-heading">Payment</h2>
            <div className={styles.fieldGrid}>
              <label className={styles.field}>
                <span>Tax rate (%)</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={taxRate}
                  onChange={(event) => setTaxRate(event.target.value)}
                  required
                />
              </label>
              <label className={styles.field}>
                <span>Payment terms</span>
                <textarea
                  name="paymentTerms"
                  value={paymentTerms}
                  onChange={(event) => setPaymentTerms(event.target.value)}
                  rows="3"
                  required
                />
              </label>
            </div>
          </section>

          <section className={styles.totals} aria-labelledby="totals-heading">
            <h2 id="totals-heading">Totals</h2>
            <dl>
              <div>
                <dt>Subtotal</dt>
                <dd>{formatCents(totals.subtotalInCents)}</dd>
              </div>
              <div>
                <dt>Tax</dt>
                <dd>{formatCents(totals.taxInCents)}</dd>
              </div>
              <div className={styles.total}>
                <dt>Total</dt>
                <dd>{formatCents(totals.totalInCents)}</dd>
              </div>
            </dl>
          </section>

          <div className={styles.actions}>
            <button
              className={styles.primaryButton}
              type="submit"
              disabled={pdfStatus !== "ready"}
            >
              {pdfStatus === "loading"
                ? "Loading PDF library…"
                : pdfStatus === "error"
                  ? "PDF library unavailable"
                  : "Download PDF"}
            </button>
            <p className={styles.privacyNote}>
              Nothing is sent to a server. The PDF is created in this browser.
            </p>
          </div>

          <p className={styles.status} role="status" aria-live="polite">
            {storageMessage || pdfMessage}
          </p>
        </form>
      </div>
    </div>
  );
}
