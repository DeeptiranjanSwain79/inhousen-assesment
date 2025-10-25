import { useContext, useEffect, useState } from "react";
import { Box, Button, Typography, Paper, Collapse } from "@mui/material";
import toast from "react-hot-toast";
import { uploadInvoice } from "../../api/invoice.api";
import AuthLayout from "../../components/wrappers/AuthLayout";
import NavbarContext from "../../contexts/Navbar.context";
import InvoiceForm from "../../components/forms/InvoiceForm";

interface LineItem {
  description: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

interface ExtractedData {
  supplier_name?: string | null;
  invoice_number?: string | null;
  invoice_date?: string | null;
  currency?: string | null;
  subtotal?: number | null;
  total?: number | null;
  line_items?: LineItem[];
}

const HomePage = () => {
  const { setAuthSidebarActiveText } = useContext(NavbarContext);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ExtractedData | null>(null);
  const [showRaw, setShowRaw] = useState(false);
  const [invoiceId, setInvoiceId] = useState("");

  useEffect(() => {
    setAuthSidebarActiveText("");
  }, [setAuthSidebarActiveText]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (selected.size > 10 * 1024 * 1024) {
      toast.error("File too large. Must be ≤ 10MB.");
      return;
    }
    setFile(selected);
    setResult(null);
  };

  const handleSubmit = async () => {
    if (!file) {
      toast.error("Please select a file first.");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("invoice", file);

      const res = await uploadInvoice(formData);

      if (res?.result) {
        setResult(res.result.extractedData);
        setInvoiceId(res.invoiceId);
        toast.success(res.message || "Invoice processed successfully!");
      } else {
        toast.error("Failed to extract invoice data.");
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error("Upload error:", err);
      toast.error(err?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // Map extracted data to InvoiceForm props
  const initialData = result
    ? {
        supplier_name: result.supplier_name || "",
        invoice_number: result.invoice_number || "",
        invoice_date: result.invoice_date || "",
        currency: result.currency || "INR",
        subtotal: result.subtotal || 0,
        total: result.total || 0,
        line_items: result.line_items || [],
        invoiceId: "temp-id", // temporary id for new invoices
      }
    : null;

  const onSuccess = () => {
    setFile(null);
    setResult(null);
  };

  return (
    <AuthLayout>
      <Box
        display="grid"
        sx={{
          placeItems: "center",
          gap: 3,
          px: 2,
          py: 4,
          width: "100%",
          mx: "auto",
        }}
      >
        <Typography
          variant="h5"
          fontWeight="600"
          textAlign="center"
          color="text.primary"
        >
          Upload Your Invoice
        </Typography>

        <Paper
          elevation={3}
          sx={{
            display: "grid",
            gap: 2,
            p: 3,
            borderRadius: 3,
            width: "100%",
          }}
        >
          <Box
            display="grid"
            gap={2}
            sx={{ justifyItems: "center", textAlign: "center" }}
          >
            <Button
              variant="outlined"
              component="label"
              sx={{
                textTransform: "none",
                width: "100%",
                maxWidth: 300,
              }}
            >
              {file ? "Change File" : "Select File"}
              <input
                type="file"
                hidden
                accept="application/pdf, image/png, image/jpeg"
                onChange={handleFileChange}
              />
            </Button>

            {file && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ wordBreak: "break-all" }}
              >
                {file.name}
              </Typography>
            )}

            <Button
              variant="contained"
              disabled={!file}
              loading={loading}
              onClick={handleSubmit}
              sx={{
                textTransform: "none",
                width: "100%",
                maxWidth: 300,
              }}
            >
              Upload & Extract
            </Button>
          </Box>
        </Paper>

        {result && (
          <>
            <Button
              onClick={() => setShowRaw((prev) => !prev)}
              variant="text"
              sx={{ mt: 2 }}
            >
              {showRaw ? "Hide Raw Data" : "Show Raw Data"}
            </Button>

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
                  {JSON.stringify(result, null, 2)}
                </Box>
              </Paper>
            </Collapse>

            <Box sx={{ width: "100%" }}>
              <InvoiceForm
                invoiceId={invoiceId}
                initialData={initialData}
                rawLLMJson={null} // already parsed
                onSuccess={onSuccess}
              />
            </Box>
          </>
        )}
      </Box>
    </AuthLayout>
  );
};

export default HomePage;
