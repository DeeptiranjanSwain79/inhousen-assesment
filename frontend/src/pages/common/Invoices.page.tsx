import { Box, CircularProgress, Paper, Typography } from "@mui/material";
import AuthLayout from "../../components/wrappers/AuthLayout";
import { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import NavbarContext from "../../contexts/Navbar.context";
import { getMyInvoices } from "../../api/invoice.api";
import toast from "react-hot-toast";
import type { InvoiceType } from "../../utils/types";
import { formatDate } from "../../utils/format";

const InvoicesPage = () => {
  const { setAuthSidebarActiveText } = useContext(NavbarContext);
  const [loading, setLoading] = useState(false);
  const [invoices, setInvoices] = useState<InvoiceType[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    setAuthSidebarActiveText("invoices");
  }, [setAuthSidebarActiveText]);

  const fetchInvoices = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getMyInvoices();
      if (res?.result) {
        setInvoices(res.result);
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error("Fetch error:", err);
      toast.error(
        err?.message || "Something went wrong. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  if (loading) {
    return (
      <AuthLayout>
        <Box display="flex" justifyContent="center" mt={6}>
          <CircularProgress size={50} />
        </Box>
      </AuthLayout>
    );
  }

  if (invoices.length === 0) {
    return (
      <AuthLayout>
        <Typography variant="h5" align="center" mt={6} color="primary">
          No invoices found
        </Typography>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { md: "1fr 1fr 1fr", xs: "1fr 1fr" },
          gap: 2,
          mt: 4,
          px: 2,
        }}
      >
        {invoices.map((invoice) => (
          <Paper
            key={invoice._id}
            sx={{
              p: 3,
              cursor: "pointer",
              borderRadius: "0.5rem",
              "&:hover": { boxShadow: 6 },
            }}
            onClick={() => navigate(`/invoices/${invoice._id}`)}
          >
            <Typography variant="subtitle2" color="textSecondary">
              Invoice ID: {invoice._id}
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: "bold" }}>
              {invoice.supplierName || "Unknown Supplier"}
            </Typography>
            <Typography variant="body2">
              Invoice #: {invoice.invoiceNumber || "N/A"}
            </Typography>
            <Typography variant="body2">
              Date:{" "}
              <strong>
                {invoice.invoiceDate
                  ? formatDate(new Date(invoice.invoiceDate))
                  : "N/A"}
              </strong>
            </Typography>
            <Typography variant="body2">
              Total:{" "}
              <strong>
                {invoice.total !== null
                  ? `${invoice.total}  ${invoice.currency || ""}`
                  : "N/A"}
              </strong>
            </Typography>
            <Typography variant="body2">
              Subtotal:{" "}
              <strong>
                {invoice.subtotal !== null
                  ? `${invoice.subtotal} ${invoice.currency || ""}`
                  : "N/A"}
              </strong>
            </Typography>
            <Typography variant="body2" mt={1}>
              Items: {invoice.lineItems?.length ?? 0}
            </Typography>
          </Paper>
        ))}
      </Box>
    </AuthLayout>
  );
};

export default InvoicesPage;
