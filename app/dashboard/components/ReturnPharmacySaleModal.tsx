"use client";
import { useEffect, useState } from "react";

interface ReturnPharmacySaleModalProps {
  saleId: number;
  onClose: () => void;
  onReturnSuccess: () => void;
}

interface PharmacySaleDTO {
  items: PharmacySaleItem[];
  id: number;
  customerName: string;
  saleDate: string;
  prescriptionVerified: boolean;
}

interface PharmacySaleItem {
  productId: string;
  name: string;
  genericName?: string;
  quantity: number;
  strength: string;
  dosageForm: string;
  batchNumber: string;
  expiryDate: string;
  prescriptionRequired: boolean;
}

interface ReturnPharmacyItem extends PharmacySaleItem {
  returnQty: number;
  reason: string;
  condition: string;
  patientSafety: boolean;
  restockable: boolean;
}

export default function ReturnPharmacySaleModal({
  saleId,
  onClose,
  onReturnSuccess,
}: ReturnPharmacySaleModalProps) {
  const [saleItems, setSaleItems] = useState<ReturnPharmacyItem[]>([]);
  const [sale, setSale] = useState<PharmacySaleDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [isExpiredWarning, setIsExpiredWarning] = useState(false);
  const [prescriptionWarning, setPrescriptionWarning] = useState(false);

  useEffect(() => {
    if (!saleId) return;

    fetch(`http://localhost:8080/api/pharmacy/sales/${saleId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch pharmacy sale");
        return res.json();
      })
      .then((data: PharmacySaleDTO) => {
        const withReturnFields = (data.items || []).map((item) => {
          const expiryDate = new Date(item.expiryDate);
          const today = new Date();
          const isExpired = expiryDate < today;
          
          // Auto-detect condition based on expiry
          let condition = "GOOD";
          if (isExpired) {
            condition = "EXPIRED";
          }

          return {
            ...item,
            returnQty: 0,
            reason: "",
            condition,
            patientSafety: false,
            restockable: !isExpired && condition === "GOOD",
          };
        });

        // Check for expired items
        const hasExpiredItems = withReturnFields.some(item => 
          new Date(item.expiryDate) < new Date()
        );
        setIsExpiredWarning(hasExpiredItems);

        // Check for prescription items
        const hasPrescriptionItems = withReturnFields.some(item => 
          item.prescriptionRequired
        );
        setPrescriptionWarning(hasPrescriptionItems);

        setSaleItems(withReturnFields);
        setSale(data);
      })
      .catch((err) => console.error("Failed to load pharmacy sale:", err));
  }, [saleId]);

  const handleItemChange = (
    index: number,
    field: keyof ReturnPharmacyItem,
    value: string | number | boolean
  ) => {
    setSaleItems((prev) => {
      const updated = prev.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      );

      // Auto-update restockable based on condition and expiry
      if (field === 'condition' || field === 'returnQty') {
        const item = updated[index];
        const expiryDate = new Date(item.expiryDate);
        const today = new Date();
        const isExpired = expiryDate < today;
        
        // Only restockable if good condition and not expired
        const restockable = item.condition === "GOOD" && !isExpired && item.returnQty > 0;
        updated[index].restockable = restockable;
        
        // Auto-set patient safety for damaged/expired items
        if (item.condition === "DAMAGED" || item.condition === "EXPIRED") {
          updated[index].patientSafety = true;
        }
      }

      return updated;
    });
  };

  const handleSubmit = async () => {
    const itemsToReturn = saleItems
      .filter((i) => i.returnQty > 0)
      .map((i) => ({
        productId: i.productId,
        quantity: i.returnQty,
        reason: i.reason,
        condition: i.condition,
        patientSafety: i.patientSafety,
        restockable: i.restockable,
      }));

    if (itemsToReturn.length === 0) {
      window.showToast("No medications to return", "error");
      return;
    }

    // Validate each item
    for (const item of saleItems) {
      if (item.returnQty > item.quantity) {
        window.showToast(
          `Return quantity for ${item.name} cannot exceed ${item.quantity} units`,
          "error"
        );
        return;
      }

      if (item.returnQty > 0 && !item.reason.trim()) {
        window.showToast(
          `Reason required for returning ${item.name}`,
          "error"
        );
        return;
      }

      // Patient safety acknowledgement for potentially harmful returns
      if ((item.condition === "DAMAGED" || item.condition === "EXPIRED") && !item.patientSafety) {
        window.showToast(
          `Patient safety must be acknowledged for ${item.name} (${item.condition})`,
          "error"
        );
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch(`http://localhost:8080/api/pharmacy/sales/${saleId}/return`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: itemsToReturn }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to process pharmacy return");
      }

      window.showToast("Medication return processed successfully", "success");
      onReturnSuccess();
      onClose();
    } catch (err) {
      console.error("Pharmacy return error:", err);
      window.showToast(
        err instanceof Error ? err.message : "Error processing medication return",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // Check if item is expired
  const isExpired = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    return expiry < today;
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50 p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-3xl max-h-[85vh] overflow-y-auto shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-center mb-6 pb-4 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              Return Medications
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Sale #{saleId} • {sale?.customerName || "Patient"} • {sale?.saleDate ? formatDate(sale.saleDate) : ""}
            </p>
            {sale?.prescriptionVerified && (
              <span className="inline-flex items-center px-2 py-1 mt-2 text-xs font-medium rounded-full bg-green-100 text-green-800">
                ✓ Prescription Verified
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 p-1"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Warnings */}
        {isExpiredWarning && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="font-medium text-red-700">Expired Medication Warning</span>
            </div>
            <p className="text-sm text-red-600">
              Some medications in this sale have expired. Expired medications must be disposed of properly and cannot be restocked.
            </p>
          </div>
        )}

        {prescriptionWarning && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="font-medium text-yellow-700">Prescription Medication Alert</span>
            </div>
            <p className="text-sm text-yellow-600">
              This sale contains prescription medications. Special handling and documentation are required for returns.
            </p>
          </div>
        )}

        {/* No Items Message */}
        {saleItems.length === 0 ? (
          <div className="text-center py-8">
            <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <p className="text-gray-500">No medications found for this pharmacy sale.</p>
          </div>
        ) : (
          /* Items List */
          <div className="space-y-4">
            {saleItems.map((item, idx) => (
              <div
                key={item.productId}
                className="border border-gray-200 rounded-lg p-4 bg-gray-50"
              >
                {/* Item Header */}
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="font-medium text-gray-800">
                      {item.name}
                      {item.genericName && (
                        <span className="text-sm text-gray-600 ml-2">({item.genericName})</span>
                      )}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {item.strength} | {item.dosageForm}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Batch: {item.batchNumber} • Exp: {formatDate(item.expiryDate)}
                      {isExpired(item.expiryDate) && (
                        <span className="ml-2 px-1.5 py-0.5 bg-red-100 text-red-800 rounded-full text-xs">
                          EXPIRED
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">
                      Sold: <span className="font-medium">{item.quantity}</span>
                    </div>
                    {item.prescriptionRequired && (
                      <span className="inline-flex items-center px-2 py-0.5 mt-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                        Rx Required
                      </span>
                    )}
                  </div>
                </div>

                {/* Return Controls */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Return Quantity (Max: {item.quantity})
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={item.quantity}
                      value={item.returnQty}
                      onChange={(e) =>
                        handleItemChange(idx, "returnQty", Number(e.target.value))
                      }
                      className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Condition
                    </label>
                    <select
                      value={item.condition}
                      onChange={(e) =>
                        handleItemChange(idx, "condition", e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="GOOD">Good Condition</option>
                      <option value="DAMAGED">Damaged</option>
                      <option value="EXPIRED">Expired</option>
                      <option value="OPENED">Opened Package</option>
                      <option value="RECALLED">Product Recall</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Reason for Return *
                    </label>
                    <textarea
                      value={item.reason}
                      onChange={(e) => handleItemChange(idx, "reason", e.target.value)}
                      className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Specify reason for medication return..."
                      rows={2}
                      required
                    />
                  </div>

                  {/* Safety & Restock Options */}
                  <div className="space-y-3 md:col-span-2">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id={`patientSafety-${idx}`}
                        checked={item.patientSafety}
                        onChange={(e) =>
                          handleItemChange(idx, "patientSafety", e.target.checked)
                        }
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label htmlFor={`patientSafety-${idx}`} className="ml-2 text-sm text-gray-700">
                        Patient safety may have been compromised
                        <span className="block text-xs text-gray-500">
                          (Check for damaged, expired, or opened medications)
                        </span>
                      </label>
                    </div>

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id={`restockable-${idx}`}
                        checked={item.restockable}
                        onChange={(e) =>
                          handleItemChange(idx, "restockable", e.target.checked)
                        }
                        disabled={item.condition !== "GOOD" || isExpired(item.expiryDate)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                      <label 
                        htmlFor={`restockable-${idx}`} 
                        className={`ml-2 text-sm ${item.condition !== "GOOD" || isExpired(item.expiryDate) ? 'text-gray-400' : 'text-gray-700'}`}
                      >
                        Can be restocked to inventory
                        <span className="block text-xs text-gray-500">
                          (Only for good condition, unexpired, unopened medications)
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Return Summary */}
                {item.returnQty > 0 && (
                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-md">
                    <div className="text-sm text-blue-700">
                      <div className="flex justify-between items-center">
                        <span>Returning:</span>
                        <span className="font-medium">{item.returnQty} units</span>
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span>Condition:</span>
                        <span className="font-medium capitalize">{item.condition.toLowerCase()}</span>
                      </div>
                      {item.patientSafety && (
                        <div className="flex items-center gap-2 mt-1 text-red-600">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          <span className="text-xs">Patient safety concern noted</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-500">
              {saleItems.filter(item => item.returnQty > 0).length} item(s) selected for return
            </div>
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors duration-200 flex items-center gap-2"
                disabled={loading}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading || saleItems.filter(item => item.returnQty > 0).length === 0}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Confirm Medication Return
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Pharmacy Return Guidelines */}
          <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-md text-xs text-gray-600">
            <div className="font-medium mb-1">Pharmacy Return Guidelines:</div>
            <ul className="list-disc pl-4 space-y-1">
              <li>All returns must be documented with reason for patient safety</li>
              <li>Expired medications must be disposed of properly</li>
              <li>Opened or damaged medications cannot be restocked</li>
              <li>Prescription medication returns require special handling</li>
              <li>Patient safety concerns must be acknowledged for damaged/expired returns</li>
              <li>All returns are subject to pharmacist approval</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}