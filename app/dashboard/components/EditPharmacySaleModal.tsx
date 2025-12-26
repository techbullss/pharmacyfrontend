import { useState, useEffect } from "react";

interface PharmacySaleItem {
  id: number;
  productId: number;
  productName: string;
  genericName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  discountAmount: number;
  profit: number;
  strength: string;
  dosageForm: string;
  batchNumber: string;
  expiryDate: string;
  prescriptionRequired: boolean;
}


interface PatientInfo {
  age: string;
  condition: string;
  prescriptionNumber: string;
  doctorName: string;
  insuranceProvider: string;
}

interface PharmacySale {
  id: number;
  customerName: string;
  customerPhone: string;
  patientInfo: PatientInfo;
  saleDate: string;
  totalAmount: number;
  vatAmount: number;
  grandTotal: number;
  paidAmount: number;
  changeAmount: number;
  balanceDue: number;
  profit: number;
  paymentStatus: string;
  paymentMethod: string;
  note: string;
  prescriptionVerified: boolean;
  items: PharmacySaleItem[];
  isDeleted?: boolean;
  deletedAt?: string | null;
}

interface Drug {
  id: number;
  drugName: string;
  brandName: string;
  genericName: string;
  sellingPrice: number;
  costPrice: number;
  stockQuantity: number;
  strength: string;
  strengthUnit: string;
  dosageForm: string;
  packageUnit: string;
  prescriptionRequired: boolean;
  expiryDate: string;
  batchNumber: string;
}
interface EditPharmacySaleModalProps {
  sale: PharmacySale | null;
  onClose: () => void;
  onSave: (updatedSale: PharmacySale) => void;
  availableDrugs: Drug[];
}

export default function EditPharmacySaleModal({ 
  sale, 
  onClose, 
  onSave, 
  availableDrugs 
}: EditPharmacySaleModalProps) {
  const [formData, setFormData] = useState<PharmacySale | null>(null);
  const [newPayment, setNewPayment] = useState<number>(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [availableStocks, setAvailableStocks] = useState<Map<number, number>>(new Map());
  const [expiryAlerts, setExpiryAlerts] = useState<string[]>([]);

  const drugsArray = Array.isArray(availableDrugs) ? availableDrugs : [];

  useEffect(() => {
    if (sale) {
      // Initialize available stocks from current drugs
      const stockMap = new Map<number, number>();
      const alerts: string[] = [];
      
      drugsArray.forEach(drug => {
        stockMap.set(drug.id, drug.stockQuantity || 0);
      });

      // Add back original quantities to available stock
      sale.items.forEach(item => {
        if (item.productId && stockMap.has(item.productId)) {
          const currentStock = stockMap.get(item.productId) || 0;
          stockMap.set(item.productId, currentStock + item.quantity);
        }

        // Check expiry dates
        const expiryDate = new Date(item.expiryDate);
        const today = new Date();
        const diffTime = expiryDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays < 0) {
          alerts.push(`${item.productName} (Batch: ${item.batchNumber}) expired on ${item.expiryDate}`);
        } else if (diffDays <= 30) {
          alerts.push(`${item.productName} (Batch: ${item.batchNumber}) expires in ${diffDays} days`);
        }
      });

      setAvailableStocks(stockMap);
      setExpiryAlerts(alerts);

      // Set form data from sale
      setFormData({ 
        ...sale,
        paymentMethod: sale.paymentMethod || "cash",
        patientInfo: sale.patientInfo || {
          age: "",
          condition: "",
          prescriptionNumber: "",
          doctorName: "",
          insuranceProvider: ""
        }
      });
    }
  }, [sale, drugsArray]);

  if (!formData) return null;

  // Get available stock for a drug
  const getAvailableStock = (drugId: number): number => {
    return availableStocks.get(drugId) || 0;
  };

  // Recalculate totals based on items with VAT
  const recalcTotals = (data: PharmacySale): PharmacySale => {
    const totalAmount = data.items.reduce((sum, item) => sum + (item.lineTotal || 0), 0);
    const paidAmount = data.paidAmount || 0;
    const vatAmount = totalAmount * 0.16; // 16% VAT for Kenya
    const grandTotal = totalAmount + vatAmount;
    const balanceDue = grandTotal - paidAmount;

    let paymentStatus: string;
    if (paidAmount >= grandTotal) {
      paymentStatus = "PAID";
    } else if (paidAmount > 0) {
      paymentStatus = "PARTIAL";
    } else {
      paymentStatus = "PENDING";
    }

    const profit = data.items.reduce((sum, item) => {
      const drug = drugsArray.find(d => d.id === item.productId);
      const buyingPrice = drug?.costPrice || 0;
      const unitProfit = item.unitPrice - buyingPrice;
      return sum + (unitProfit * item.quantity - item.discountAmount);
    }, 0);

    return { 
      ...data, 
      totalAmount, 
      vatAmount,
      grandTotal,
      balanceDue, 
      paymentStatus,
      profit 
    };
  };

  const handleChange = (field: keyof PharmacySale, value: string | number | PatientInfo | boolean) => {
    setFormData((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, [field]: value };
      return recalcTotals(updated);
    });
  };

  const handlePatientInfoChange = (field: keyof PatientInfo, value: string) => {
    setFormData((prev) => {
      if (!prev) return prev;
      const updatedPatientInfo = { ...prev.patientInfo, [field]: value };
      return { ...prev, patientInfo: updatedPatientInfo };
    });
  };

  const handleItemChange = (index: number, field: keyof PharmacySaleItem, value: string | number | boolean) => {
    setFormData((prev) => {
      if (!prev) return prev;
      const updatedItems = [...prev.items];
      const item = updatedItems[index];
      
      // Check prescription drugs
      if (field === 'quantity' && item.prescriptionRequired && !formData.prescriptionVerified) {
        setErrors(["Prescription verification required for this medication"]);
        return prev;
      }

      // For quantity changes, check stock availability
      if (field === 'quantity') {
        const requestedQuantity = Number(value);
        const originalQuantity = item.quantity;
        const availableStock = getAvailableStock(item.productId);
        
        const quantityChange = requestedQuantity - originalQuantity;
        
        if (quantityChange > 0 && quantityChange > availableStock) {
          setErrors([`Insufficient stock for ${item.productName}. Available: ${availableStock}, Additional needed: ${quantityChange}`]);
          return prev;
        }
      }

      const updatedItem = {
        ...item,
        [field]: field === 'quantity' || field === 'discountAmount' || field === 'unitPrice' 
          ? Number(value) 
          : value,
      };

      // Recalculate lineTotal if quantity, unitPrice, or discount changes
      if (field === 'quantity' || field === 'unitPrice' || field === 'discountAmount') {
        const quantity = field === 'quantity' ? Number(value) : updatedItem.quantity;
        const unitPrice = field === 'unitPrice' ? Number(value) : updatedItem.unitPrice;
        const discount = field === 'discountAmount' ? Number(value) : updatedItem.discountAmount;
        
        const lineTotal = (unitPrice * quantity) - discount;
        const drug = drugsArray.find(d => d.id === item.productId);
        const buyingPrice = drug?.costPrice || 0;
        const profit = (unitPrice - buyingPrice) * quantity - discount;
        
        updatedItem.quantity = quantity;
        updatedItem.unitPrice = unitPrice;
        updatedItem.discountAmount = discount;
        updatedItem.lineTotal = lineTotal;
        updatedItem.profit = profit;
      }

      updatedItems[index] = updatedItem;
      const updatedSale = { ...prev, items: updatedItems };
      setErrors([]);
      return recalcTotals(updatedSale);
    });
  };

  const removeItem = (index: number) => {
    setFormData((prev) => {
      if (!prev) return prev;
      const itemToRemove = prev.items[index];
      
      // Update available stock when removing item
      if (itemToRemove.productId) {
        const currentStock = availableStocks.get(itemToRemove.productId) || 0;
        availableStocks.set(itemToRemove.productId, currentStock + itemToRemove.quantity);
      }
      
      const updatedItems = prev.items.filter((_, i) => i !== index);
      const updatedSale = { ...prev, items: updatedItems };
      return recalcTotals(updatedSale);
    });
  };

  const applyNewPayment = () => {
    if (!formData) return;
    if (newPayment <= 0) {
      setErrors(["Payment amount must be greater than 0"]);
      return;
    }

    const updated = {
      ...formData,
      paidAmount: formData.paidAmount + newPayment,
    };

    setFormData(recalcTotals(updated));
    setNewPayment(0);
    setErrors([]);
  };

  const validateForm = (): boolean => {
    const newErrors: string[] = [];
    
    // Check for prescription drugs
    const hasPrescriptionDrugs = formData.items.some(item => item.prescriptionRequired);
    if (hasPrescriptionDrugs && !formData.prescriptionVerified) {
      newErrors.push("Prescription verification required for prescription drugs");
    }

    // Patient information validation for prescription drugs
    if (hasPrescriptionDrugs) {
      if (!formData.patientInfo.age?.trim()) {
        newErrors.push("Patient age is required for prescription drugs");
      }
      if (!formData.patientInfo.condition?.trim()) {
        newErrors.push("Medical condition is required for prescription drugs");
      }
    }

    // Only require customer info if balance is due
    const hasBalanceDue = formData.balanceDue > 0;
    
    if (hasBalanceDue) {
      if (!formData.customerName?.trim()) {
        newErrors.push("Patient name is required when balance is due");
      }
      if (!formData.customerPhone?.trim()) {
        newErrors.push("Patient phone is required when balance is due");
      }
      
      // Phone validation for Kenyan numbers
      const phoneRegex = /^(07|01)\d{8}$/;
      if (formData.customerPhone && !phoneRegex.test(formData.customerPhone.replace(/\s/g, ''))) {
        newErrors.push("Phone must start with 07 or 01 and be 10 digits");
      }
    }
    
    if (!formData.saleDate) {
      newErrors.push("Sale date is required");
    }
    if (formData.items.length === 0) {
      newErrors.push("At least one medication is required");
    }
    if (formData.paidAmount < 0) {
      newErrors.push("Paid amount cannot be negative");
    }
    if (!formData.paymentMethod) {
      newErrors.push("Payment method is required");
    }
    
    // Check stock for all items
    formData.items.forEach(item => {
      if (item.productId > 0) {
        const availableStock = getAvailableStock(item.productId);
        if (item.quantity > availableStock) {
          newErrors.push(`Insufficient stock for ${item.productName}. Available: ${availableStock}, Requested: ${item.quantity}`);
        }
      }
      
      // Check expiry dates
      if (item.expiryDate) {
        const expiryDate = new Date(item.expiryDate);
        const today = new Date();
        if (expiryDate < today) {
          newErrors.push(`${item.productName} (Batch: ${item.batchNumber}) has expired`);
        }
      }
    });

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSaveWithItems = async () => {
    if (!formData) return;
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Transform items for pharmacy backend
      const itemsForBackend = formData.items.map(item => ({
        productId: item.productId,
        name: item.productName,
        strength: item.strength,
        dosageForm: item.dosageForm,
        price: item.unitPrice,
        quantity: item.quantity,
        discountAmount: item.discountAmount,
        total: item.lineTotal,
        batchNumber: item.batchNumber,
        expiryDate: item.expiryDate,
        prescriptionRequired: item.prescriptionRequired
      }));

      const response = await fetch(`http://localhost:8080/api/pharmacy/sales/${formData.id}/edit`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: formData.customerName,
          customerPhone: formData.customerPhone,
          patientInfo: formData.patientInfo,
          paymentMethod: formData.paymentMethod,
          saleDate: formData.saleDate,
          paidAmount: formData.paidAmount,
          prescriptionVerified: formData.prescriptionVerified,
          note: formData.note,
          items: itemsForBackend,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update pharmacy sale");
      }

      const updatedSale = await response.json();
      onSave({ ...formData, ...updatedSale });
      onClose();
      window.showToast("Pharmacy sale updated successfully!", "success");
    } catch (err: unknown) {
      console.error("Error updating pharmacy sale:", err);
      window.showToast((err as Error).message || "Failed to update pharmacy sale", "error");
    } finally {
      setLoading(false);
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-6xl p-6 overflow-y-auto max-h-[90vh]">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-semibold">Edit Pharmacy Sale #{formData.id}</h2>
            <p className="text-sm text-gray-500">Update medication dispensing record</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 p-1">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Expiry Alerts */}
        {expiryAlerts.length > 0 && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md text-sm">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="font-medium text-yellow-700">Expiry Alerts</span>
            </div>
            <ul className="list-disc pl-5 space-y-1">
              {expiryAlerts.map((alert, i) => (
                <li key={i} className="text-yellow-700">{alert}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Validation errors */}
        {errors.length > 0 && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">Validation Errors</span>
            </div>
            <ul className="list-disc pl-5">
              {errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Patient Information */}
        <div className="mb-6">
          <h3 className="font-medium mb-3 text-blue-700 border-b pb-2">Patient Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Patient Name {formData.balanceDue > 0 ? "*" : ""}
              </label>
              <input
                type="text"
                value={formData.customerName || ""}
                onChange={(e) => handleChange("customerName", e.target.value)}
                className="border px-3 py-2 rounded-md w-full"
                placeholder="Patient Name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Phone {formData.balanceDue > 0 ? "*" : ""}
              </label>
              <input
                type="tel"
                value={formData.customerPhone || ""}
                onChange={(e) => handleChange("customerPhone", e.target.value)}
                className="border px-3 py-2 rounded-md w-full"
                placeholder="07XXXXXXXX"
              />
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-1">Prescription Verified</label>
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="checkbox"
                    checked={formData.prescriptionVerified}
                    onChange={(e) => handleChange("prescriptionVerified", e.target.checked)}
                    className="w-5 h-5 text-blue-600"
                  />
                  <span className="text-sm">
                    {formData.prescriptionVerified ? "✓ Verified" : "✗ Not Verified"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Medical Information */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Age</label>
              <input
                type="text"
                value={formData.patientInfo.age || ""}
                onChange={(e) => handlePatientInfoChange("age", e.target.value)}
                className="border px-3 py-2 rounded-md w-full"
                placeholder="e.g., 35 years"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Condition</label>
              <input
                type="text"
                value={formData.patientInfo.condition || ""}
                onChange={(e) => handlePatientInfoChange("condition", e.target.value)}
                className="border px-3 py-2 rounded-md w-full"
                placeholder="e.g., Hypertension"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Prescription No.</label>
              <input
                type="text"
                value={formData.patientInfo.prescriptionNumber || ""}
                onChange={(e) => handlePatientInfoChange("prescriptionNumber", e.target.value)}
                className="border px-3 py-2 rounded-md w-full"
                placeholder="Prescription number"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Doctor</label>
              <input
                type="text"
                value={formData.patientInfo.doctorName || ""}
                onChange={(e) => handlePatientInfoChange("doctorName", e.target.value)}
                className="border px-3 py-2 rounded-md w-full"
                placeholder="Doctor's name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Insurance</label>
              <input
                type="text"
                value={formData.patientInfo.insuranceProvider || ""}
                onChange={(e) => handlePatientInfoChange("insuranceProvider", e.target.value)}
                className="border px-3 py-2 rounded-md w-full"
                placeholder="Insurance provider"
              />
            </div>
          </div>
        </div>

        {/* Sale Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-1">Sale Date *</label>
            <input
              type="datetime-local"
              value={formData.saleDate.slice(0, 16)}
              onChange={(e) => handleChange("saleDate", e.target.value)}
              className="border px-3 py-2 rounded-md w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Payment Method *</label>
            <select
              value={formData.paymentMethod || ""}
              onChange={(e) => handleChange("paymentMethod", e.target.value)}
              className="border px-3 py-2 rounded-md w-full"
            >
              <option value="">Select Payment Method</option>
              <option value="cash">Cash</option>
              <option value="mpesa">M-Pesa</option>
              <option value="bank">Bank Transfer</option>
              <option value="insurance">Insurance</option>
              <option value="nhif">NHIF</option>
              <option value="credit">Credit</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Medical Notes</label>
            <textarea
              value={formData.note || ""}
              onChange={(e) => handleChange("note", e.target.value)}
              className="border px-3 py-2 rounded-md w-full h-full"
              placeholder="Add medical notes or instructions..."
              rows={2}
            />
          </div>
        </div>

        {/* Medications Section */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-medium text-blue-700">Medications</h3>
            <span className="text-sm text-gray-500">
              {formData.items.filter(item => item.prescriptionRequired).length} prescription item(s)
            </span>
          </div>
          
          {/* Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-left">Medication</th>
                  <th className="p-3 text-center">Strength/Form</th>
                  <th className="p-3 text-center">Batch/Expiry</th>
                  <th className="p-3 text-center">Qty</th>
                  <th className="p-3 text-right">Unit Price</th>
                  <th className="p-3 text-right">Discount</th>
                  <th className="p-3 text-right">Total</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {formData.items.map((item, index) => (
                  <tr key={index} className="border-t hover:bg-gray-50">
                    <td className="p-3">
                      <div className="font-medium">{item.productName}</div>
                      <div className="flex items-center gap-2 mt-1">
                        {item.prescriptionRequired && (
                          <span className="px-1.5 py-0.5 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                            Rx
                          </span>
                        )}
                        <div className="text-xs text-gray-500">
                          Available: {getAvailableStock(item.productId)}
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-center text-sm">
                      {item.strength} | {item.dosageForm}
                    </td>
                    <td className="p-3 text-center text-xs">
                      <div>Batch: {item.batchNumber}</div>
                      <div className={`mt-1 ${new Date(item.expiryDate) < new Date() ? 'text-red-600' : 'text-gray-500'}`}>
                        Exp: {formatDate(item.expiryDate)}
                      </div>
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
                        className="border px-2 py-1 rounded w-full text-center"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(index, 'unitPrice', Number(e.target.value))}
                        className="border px-2 py-1 rounded w-full text-right"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        max={item.unitPrice * item.quantity * 0.05}
                        value={item.discountAmount || 0}
                        onChange={(e) => handleItemChange(index, 'discountAmount', Number(e.target.value))}
                        className="border px-2 py-1 rounded w-full text-right"
                      />
                    </td>
                    <td className="p-3 text-right font-medium">
                      Ksh{item.lineTotal?.toFixed(2)}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => removeItem(index)}
                        className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 text-sm"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="p-4 bg-gray-50 rounded-md">
            <h4 className="font-medium mb-3 text-gray-700">Financial Summary</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-medium">Ksh{formData.totalAmount?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>VAT (16%):</span>
                <span className="font-medium text-yellow-600">Ksh{formData.vatAmount?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="font-bold">Grand Total:</span>
                <span className="font-bold text-green-600">Ksh{formData.grandTotal?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Paid Amount:</span>
                <span className="font-medium">Ksh{formData.paidAmount?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Balance Due:</span>
                <span className={`font-medium ${formData.balanceDue > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  Ksh{Math.abs(formData.balanceDue).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span>Net Profit:</span>
                <span className="font-bold text-blue-600">Ksh{(formData.profit || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Payment Status:</span>
                <span className={`font-bold ${
                  formData.paymentStatus === 'PAID' ? 'text-green-600' :
                  formData.paymentStatus === 'PARTIAL' ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {formData.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-blue-50 rounded-md">
            <h4 className="font-medium mb-3 text-blue-700">Add Payment</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Payment Amount (Ksh)</label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newPayment}
                    onChange={(e) => setNewPayment(Number(e.target.value))}
                    className="border px-3 py-2 rounded-md w-full"
                    placeholder="Enter payment amount"
                  />
                  <button
                    onClick={applyNewPayment}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 whitespace-nowrap"
                    disabled={newPayment <= 0}
                  >
                    Apply Payment
                  </button>
                </div>
              </div>
              <div className="text-sm text-gray-600 space-y-1">
                <p>Current Payment: <strong>Ksh{formData.paidAmount?.toFixed(2)}</strong></p>
                <p>Grand Total: <strong>Ksh{formData.grandTotal?.toFixed(2)}</strong></p>
                <p>Remaining Balance: <strong>Ksh{formData.balanceDue?.toFixed(2)}</strong></p>
                {formData.balanceDue > 0 && (
                  <p className="text-xs text-red-600 mt-2">
                    <svg className="inline w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    Patient information required for outstanding balance
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between pt-4 border-t">
          <div className="flex space-x-2">
            <button
              onClick={handleSaveWithItems}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Updating...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Save Changes
                </>
              )}
            </button>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Cancel
            </button>
          </div>
        </div>

        {/* Pharmacy Information */}
        <div className="mt-6 p-4 bg-gray-50 rounded-md text-sm text-gray-600">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <span className="font-medium">Pharmacy Guidelines</span>
          </div>
          <ul className="list-disc pl-5 space-y-1">
            <li>Prescription verification is required for all Rx medications</li>
            <li>Maximum discount allowed is 5% of the current price</li>
            <li>Patient information must be complete for prescription drugs</li>
            <li>Check expiry dates before dispensing medications</li>
            <li>VAT is automatically calculated at 16% for all pharmaceutical sales</li>
            <li>Stock levels are validated in real-time</li>
            <li>Changes to prescription drugs require re-verification</li>
          </ul>
        </div>
      </div>
    </div>
  );
}