/* eslint-disable @typescript-eslint/no-explicit-any */
import { OpenInNew } from "@mui/icons-material";
import {
  Box,
  Button,
  CircularProgress,
  Collapse,
  Paper,
  Typography,
} from "@mui/material";
import { useCallback, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useParams } from "react-router-dom";
import { getInvoiceDetails } from "../../api/invoice.api";
import InvoiceForm from "../../components/forms/InvoiceForm";
import AuthLayout from "../../components/wrappers/AuthLayout";
import NavbarContext from "../../contexts/Navbar.context";
import type { InvoiceType } from "../../utils/types";
import { formatDate } from "../../utils/format";

const InvoiceDetailsPage = () => {
  const { setAuthSidebarActiveText } = useContext(NavbarContext);
  const { invoiceId } = useParams();
  const [loading, setLoading] = useState(false);
  const [invoice, setInvoice] = useState<InvoiceType | null>(null);
  const [showRaw, setShowRaw] = useState(false);

  useEffect(() => {
    setAuthSidebarActiveText("invoices");
  }, [setAuthSidebarActiveText]);

  const fetchInvoice = useCallback(async () => {
    if (!invoiceId) return;
    try {
      setLoading(true);
      const res = await getInvoiceDetails(invoiceId);
      if (res?.result) {
        setInvoice(res.result);
      }
    } catch (err: any) {
      console.error("Fetch error:", err);
      toast.error(
        err?.message || "Something went wrong. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  }, [invoiceId]);

  useEffect(() => {
    fetchInvoice();
  }, [fetchInvoice]);

  if (loading) {
    return (
      <AuthLayout>
        <Box display="flex" justifyContent="center" mt={6}>
          <CircularProgress size={50} />
        </Box>
      </AuthLayout>
    );
  }

  if (!invoice) {
    return (
      <AuthLayout>
        <Typography variant="h5" align="center" mt={6}>
          No invoices found
        </Typography>
      </AuthLayout>
    );
  }

  const hasStoredData = invoice.lineItems && invoice.lineItems.length > 0;

  // Map invoice data to initialData for InvoiceForm
  const initialData = {
    supplier_name: invoice.supplierName || "",
    invoice_number: invoice.invoiceNumber || "",
    invoice_date: invoice.invoiceDate || "",
    currency: invoice.currency || "INR",
    subtotal: invoice.subtotal || 0,
    total: invoice.total || 0,
    line_items: (invoice.lineItems || []).map((li) => ({
      description: li.description,
      quantity: li.quantity,
      unit_price: li.unitPrice, // camelCase → snake_case
      line_total: li.lineTotal,
    })),
    invoiceId: invoice._id,
  };

  return (
    <AuthLayout>
      {/* --- INVOICE SUMMARY --- */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          p: 2,
          borderRadius: 2,
          backgroundColor: "background.paper",
          boxShadow: 1,
          mt: 2,
        }}
      >
        <Typography variant="h6" fontWeight={600}>
          Invoice Summary
        </Typography>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
          <SummaryItem label="Status" value={invoice.status} />
          <SummaryItem
            label="Created At"
            value={new Date(invoice.createdAt).toLocaleString()}
          />
          <SummaryItem
            label="Updated At"
            value={new Date(invoice.updatedAt).toLocaleString()}
          />
          <SummaryItem label="Supplier" value={invoice.supplierName} />
          <SummaryItem label="Invoice No." value={invoice.invoiceNumber} />
          <SummaryItem
            label="Date"
            value={
              invoice.invoiceDate
                ? formatDate(new Date(invoice.invoiceDate))
                : ""
            }
          />
          <SummaryItem label="Currency" value={invoice.currency} />
          <SummaryItem label="Subtotal" value={invoice.subtotal?.toFixed(2)} />
          <SummaryItem label="Total" value={invoice.total?.toFixed(2)} />
        </Box>
      </Box>

      {invoice.rawLLMJson && (
        <>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexDirection: { md: "row", xs: "column" },
              px: 1,
            }}
          >
            <Button
              onClick={() => setShowRaw((prev) => !prev)}
              variant="text"
              sx={{ mt: 2 }}
            >
              {showRaw ? "Hide Raw Data" : "Show Raw Data"}
            </Button>

            <Button
              onClick={() => window.open(invoice.filePath, "_blank")}
              variant="outlined"
              sx={{ mt: 2 }}
              endIcon={<OpenInNew color="primary" />}
            >
              View Uploaded File
            </Button>
          </Box>

          <Collapse in={showRaw} sx={{ width: "100%" }}>
            <Paper
              elevation={1}
              sx={{
                mt: 1,
                p: 2,
                borderRadius: 2,
                backgroundColor: "background.paper",
                overflowX: "auto",
              }}
            >
              <Typography variant="h6" fontWeight={600} mb={1}>
                Raw Extracted Data
              </Typography>
              <Box
                component="pre"
                sx={{
                  fontSize: "0.85rem",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}
              >
                {JSON.stringify(invoice.rawLLMJson, null, 2)}
              </Box>
            </Paper>
          </Collapse>
        </>
      )}

      <InvoiceForm
        invoiceId={invoiceId!}
        initialData={hasStoredData ? initialData : null}
        rawLLMJson={invoice.rawLLMJson}
        onSuccess={fetchInvoice}
      />
    </AuthLayout>
  );
};

const SummaryItem = ({ label, value }: { label: string; value: any }) => (
  <Box sx={{ minWidth: 160 }}>
    <Typography variant="body2" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="body1" fontWeight={500}>
      {value ?? "-"}
    </Typography>
  </Box>
);

export default InvoiceDetailsPage;
