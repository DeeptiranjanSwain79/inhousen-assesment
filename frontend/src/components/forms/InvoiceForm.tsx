/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Divider,
  IconButton,
} from "@mui/material";
import { AiOutlinePlus } from "react-icons/ai";
import toast from "react-hot-toast";
import { red } from "../../utils/themes";
import { saveInvoice } from "../../api/invoice.api";
import { DeleteOutline } from "@mui/icons-material";

export interface LineItem {
  description: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

interface InvoiceFormProps {
  invoiceId: string;
  initialData?: {
    supplier_name?: string;
    invoice_number?: string;
    invoice_date?: string;
    currency?: string;
    subtotal?: number;
    total?: number;
    line_items?: LineItem[];
    invoiceId?: string;
  } | null;
  rawLLMJson?: any;
  onSuccess?: () => void;
}

const InvoiceForm = ({
  invoiceId,
  initialData = null,
  rawLLMJson = null,
  onSuccess,
}: InvoiceFormProps) => {
  const [supplierName, setSupplierName] = useState(
    initialData?.supplier_name || ""
  );
  const [invoiceNumber, setInvoiceNumber] = useState(
    initialData?.invoice_number || ""
  );
  const [invoiceDate, setInvoiceDate] = useState(
    initialData?.invoice_date || ""
  );
  const [currency, setCurrency] = useState(initialData?.currency || "USD");
  const [subtotal, setSubtotal] = useState(initialData?.subtotal || 0);
  const [total, setTotal] = useState(initialData?.total || 0);
  const [lineItems, setLineItems] = useState<LineItem[]>(
    initialData?.line_items || []
  );
  const [loading, setLoading] = useState(false);

  // Recalculate totals
  const calculateTotals = useCallback(() => {
    const sub = lineItems.reduce(
      (acc, item) => acc + (item.line_total || 0),
      0
    );
    setSubtotal(isNaN(sub) ? 0 : Number(sub.toFixed(2)));
    setTotal(isNaN(sub) ? 0 : Number(sub.toFixed(2)));
  }, [lineItems]);

  useEffect(() => {
    calculateTotals();
  }, [calculateTotals]);

  const handleLineItemChange = (
    index: number,
    field: keyof LineItem,
    value: string | number
  ) => {
    const updated = [...lineItems];
    (updated[index] as any)[field] = value;

    if (field === "quantity" || field === "unit_price") {
      updated[index].line_total =
        Number(updated[index].quantity) * Number(updated[index].unit_price);
    }

    setLineItems(updated);
  };

  const addLineItem = () => {
    setLineItems([
      ...lineItems,
      { description: "", quantity: 1, unit_price: 0, line_total: 0 },
    ]);
  };

  const removeLineItem = (index: number) => {
    const updated = [...lineItems];
    updated.splice(index, 1);
    setLineItems(updated);
  };

  const handleParseLLM = () => {
    if (!rawLLMJson) return;

    setSupplierName(rawLLMJson.supplier_name || "");
    setInvoiceNumber(rawLLMJson.invoice_number || "");
    setInvoiceDate(rawLLMJson.invoice_date || "");
    setCurrency(rawLLMJson.currency || "USD");

    const items: LineItem[] = (rawLLMJson.line_items || []).map((li: any) => ({
      description: li.description || "",
      quantity: li.quantity || 0,
      unit_price: li.unit_price ?? li.unitPrice ?? 0,
      line_total: li.line_total ?? li.lineTotal ?? 0,
    }));

    setLineItems(items);
  };

  const handleSubmit = async () => {
    if (!supplierName || !invoiceNumber || !invoiceDate) {
      toast.error("Please fill all required invoice fields.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        invoiceId,
        supplierName,
        invoiceNumber,
        invoiceDate,
        currency,
        subtotal,
        total,
        lineItems,
      };

      const response = await saveInvoice(invoiceId, payload);
      if (response) {
        toast.success(response?.message || "Invoice saved successfully!");
        onSuccess?.();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to save invoice.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: "grid", gap: 2, p: 4 }}>
      <Typography variant="h5" sx={{ color: red, mb: 2 }}>
        Invoice Details
      </Typography>

      {rawLLMJson && (
        <Button
          variant="outlined"
          color="primary"
          sx={{ mb: 2 }}
          onClick={handleParseLLM}
        >
          Parse LLM Data
        </Button>
      )}

      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr 1fr" },
        }}
      >
        <TextField
          label="Supplier Name"
          value={supplierName}
          onChange={(e) => setSupplierName(e.target.value)}
        />
        <TextField
          label="Invoice Number"
          value={invoiceNumber}
          onChange={(e) => setInvoiceNumber(e.target.value)}
        />
        <TextField
          label="Invoice Date"
          type="date"
          value={invoiceDate}
          onChange={(e) => setInvoiceDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          label="Currency"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
        />
      </Box>

      <Divider sx={{ my: 2 }} />

      <Typography variant="h6" sx={{ mb: 1 }}>
        Line Items
      </Typography>

      {lineItems.map((item, index) => (
        <Box
          key={index}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "4fr 1fr 1fr 1fr 0.2fr" },
            gap: 1,
            alignItems: "center",
            mb: 1,
          }}
        >
          <TextField
            label="Description"
            value={item.description}
            onChange={(e) =>
              handleLineItemChange(index, "description", e.target.value)
            }
          />
          <TextField
            label="Quantity"
            type="number"
            value={item.quantity}
            onChange={(e) =>
              handleLineItemChange(index, "quantity", Number(e.target.value))
            }
          />
          <TextField
            label="Unit Price"
            type="number"
            value={item.unit_price}
            onChange={(e) =>
              handleLineItemChange(index, "unit_price", Number(e.target.value))
            }
          />
          <TextField
            label="Line Total"
            type="number"
            value={item.line_total}
            InputProps={{ readOnly: true }}
          />
          <IconButton onClick={() => removeLineItem(index)} sx={{ color: red }}>
            <DeleteOutline />
          </IconButton>
        </Box>
      ))}

      <Button
        startIcon={<AiOutlinePlus />}
        onClick={addLineItem}
        sx={{ mb: 2 }}
      >
        Add Line Item
      </Button>

      <Divider sx={{ my: 2 }} />

      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
        }}
      >
        <TextField
          label="Subtotal"
          value={subtotal}
          InputProps={{ readOnly: true }}
        />
        <TextField
          label="Total"
          value={total}
          InputProps={{ readOnly: true }}
        />
      </Box>

      <Button
        variant="contained"
        sx={{ mt: 2, backgroundColor: red }}
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? "Saving..." : "Save Invoice"}
      </Button>
    </Box>
  );
};

export default InvoiceForm;
