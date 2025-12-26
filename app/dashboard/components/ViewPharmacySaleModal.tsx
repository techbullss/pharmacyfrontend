"use client";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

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

interface ViewPharmacySaleModalProps {
  sale: PharmacySale | null;
  onClose: () => void;
}

export default function ViewPharmacySaleModal({ sale, onClose }: ViewPharmacySaleModalProps) {
  if (!sale) return null;

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Check if item is expired
  const isExpired = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    return expiry < today;
  };

  // Generate pharmacy PDF
  const generateSalePDF = (type: "invoice" | "receipt") => {
    const doc = new jsPDF();

    // Pharmacy Header
    doc.setFontSize(18);
    doc.setTextColor(0, 0, 128); // Blue color for medical
    doc.text("PHARMACY DISPENSING", 14, 15);
    
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text("Licensed Pharmacy", 14, 22);
    doc.text("PCPB License No: XXXX-XXXX", 14, 27);
    doc.text("Contact: 07XX XXX XXX", 14, 32);

    // Title
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 128);
    doc.text(type === "invoice" ? "MEDICAL INVOICE" : "PHARMACY RECEIPT", 150, 15);

    // Document info
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text(`Document #: PH-${sale.id}`, 150, 25);
    doc.text(`Date: ${formatDate(sale.saleDate)}`, 150, 30);
    doc.text(`Pharmacist ID: PHARM-001`, 150, 35);

    let yPos = 45;

    // Patient Information
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 128);
    doc.text("PATIENT INFORMATION", 14, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text(`Name: ${sale.customerName || "Not provided"}`, 14, yPos);
    yPos += 5;
    
    if (sale.customerPhone) {
      doc.text(`Phone: ${sale.customerPhone}`, 14, yPos);
      yPos += 5;
    }

    if (sale.patientInfo?.condition) {
      doc.text(`Condition: ${sale.patientInfo.condition}`, 14, yPos);
      yPos += 5;
    }

    if (sale.patientInfo?.age) {
      doc.text(`Age: ${sale.patientInfo.age}`, 14, yPos);
      yPos += 5;
    }

    if (sale.patientInfo?.doctorName) {
      doc.text(`Doctor: ${sale.patientInfo.doctorName}`, 14, yPos);
      yPos += 5;
    }

    if (sale.prescriptionVerified) {
      doc.setTextColor(0, 128, 0);
      doc.text("✓ Prescription Verified", 14, yPos);
      doc.setTextColor(0, 0, 0);
      yPos += 8;
    } else if (sale.items.some(item => item.prescriptionRequired)) {
      doc.setTextColor(220, 0, 0);
      doc.text("⚠ Prescription Required", 14, yPos);
      doc.setTextColor(0, 0, 0);
      yPos += 8;
    }

    // Medications Table
    const tableHeaders = [["Medication", "Strength", "Qty", "Unit Price", "Total"]];
    const tableData = sale.items.map((item) => [
      item.productName,
      item.strength,
      item.quantity.toString(),
      `KES ${item.unitPrice?.toFixed(2)}`,
      `KES ${item.lineTotal?.toFixed(2)}`
    ]);

    autoTable(doc, {
      startY: yPos + 5,
      head: tableHeaders,
      body: tableData,
      headStyles: { fillColor: [0, 0, 128], textColor: 255 },
      theme: 'grid',
    });

    const finalY = (doc as any).lastAutoTable?.finalY || yPos + 30;

    // Financial Summary
    doc.setFontSize(11);
    doc.text("FINANCIAL SUMMARY", 14, finalY + 10);
    
    doc.setFontSize(10);
    let summaryY = finalY + 18;
    
    doc.text(`Subtotal:`, 14, summaryY);
    doc.text(`KES ${sale.totalAmount.toFixed(2)}`, 150, summaryY);
    summaryY += 6;
    
    doc.text(`VAT (16%):`, 14, summaryY);
    doc.text(`KES ${sale.vatAmount.toFixed(2)}`, 150, summaryY);
    summaryY += 6;
    
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text(`Grand Total:`, 14, summaryY);
    doc.text(`KES ${sale.grandTotal.toFixed(2)}`, 150, summaryY);
    summaryY += 8;
    
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Paid:`, 14, summaryY);
    doc.text(`KES ${sale.paidAmount.toFixed(2)}`, 150, summaryY);
    summaryY += 6;

    if (type === "invoice") {
      // Invoice shows balance due
      doc.text(`Balance Due:`, 14, summaryY);
      doc.text(`KES ${sale.balanceDue.toFixed(2)}`, 150, summaryY);
      summaryY += 6;
    } else {
      // Receipt shows change
      doc.text(`Change:`, 14, summaryY);
      doc.text(`KES ${sale.changeAmount.toFixed(2)}`, 150, summaryY);
      summaryY += 6;
    }

    if (sale.paymentMethod) {
      doc.text(`Payment Method: ${sale.paymentMethod.toUpperCase()}`, 14, summaryY);
      summaryY += 6;
    }

    if (sale.note) {
      doc.text(`Instructions: ${sale.note}`, 14, summaryY);
      summaryY += 6;
    }

    // Pharmacy Footer
    const footerY = summaryY + 15;
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text("IMPORTANT MEDICATION INFORMATION", 14, footerY);
    doc.text("1. Take medications as prescribed by your doctor", 14, footerY + 5);
    doc.text("2. Complete the full course even if you feel better", 14, footerY + 10);
    doc.text("3. Store medications in a cool, dry place away from direct sunlight", 14, footerY + 15);
    doc.text("4. Keep all medicines out of reach of children", 14, footerY + 20);
    doc.text("5. Report any adverse reactions to your doctor immediately", 14, footerY + 25);
    doc.text("6. Do not share your medications with others", 14, footerY + 30);
    
    doc.text("For questions or concerns, contact your pharmacist", 14, footerY + 40);
    doc.text("Thank you for choosing our pharmacy!", 14, footerY + 45);

    doc.save(`${type}_pharmacy_${sale.id}_${new Date().getTime()}.pdf`);
    return doc;
  };

  // Share using Web Share API
  const shareSale = async (type: "invoice" | "receipt") => {
    const doc = generateSalePDF(type);
    const pdfBlob = doc.output("blob");
    const file = new File([pdfBlob], `${type}_pharmacy_${sale.id}.pdf`, {
      type: "application/pdf",
    });

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${type.toUpperCase()} for ${sale.customerName || "Patient #" + sale.id}`,
          text: `Pharmacy ${type} from your medical visit`,
          files: [file],
        });
      } catch (err) {
        console.error("Share canceled or failed:", err);
      }
    } else {
      window.showToast("Sharing not supported on this browser. Please download the PDF instead.", "error");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        {/* Header - Fixed */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 flex-shrink-0">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Pharmacy {sale.balanceDue > 0 ? "Invoice" : "Receipt"} #PH-{sale.id}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {formatDate(sale.saleDate)}
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Patient Information */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
              <h3 className="font-medium text-gray-900">Patient Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-blue-50 p-4 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="font-medium">{sale.customerName || "Not provided"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Phone</p>
                <p className="font-medium">{sale.customerPhone || "Not provided"}</p>
              </div>
              {sale.patientInfo?.condition && (
                <div>
                  <p className="text-sm text-gray-600">Medical Condition</p>
                  <p className="font-medium">{sale.patientInfo.condition}</p>
                </div>
              )}
              {sale.patientInfo?.age && (
                <div>
                  <p className="text-sm text-gray-600">Age</p>
                  <p className="font-medium">{sale.patientInfo.age}</p>
                </div>
              )}
              {sale.patientInfo?.doctorName && (
                <div>
                  <p className="text-sm text-gray-600">Doctor</p>
                  <p className="font-medium">{sale.patientInfo.doctorName}</p>
                </div>
              )}
              {sale.patientInfo?.insuranceProvider && (
                <div>
                  <p className="text-sm text-gray-600">Insurance</p>
                  <p className="font-medium">{sale.patientInfo.insuranceProvider}</p>
                </div>
              )}
              <div className="md:col-span-2">
                <div className="flex items-center gap-2 mt-2">
                  <div className={`p-1.5 rounded-full ${sale.prescriptionVerified ? 'bg-green-100' : 'bg-yellow-100'}`}>
                    {sale.prescriptionVerified ? (
                      <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <span className={`font-medium ${sale.prescriptionVerified ? 'text-green-700' : 'text-yellow-700'}`}>
                    {sale.prescriptionVerified ? 'Prescription Verified' : 'Prescription Verification Required'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Medications */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a3 3 0 013-3h5c.256 0 .512.098.707.293l7 7zM5 6a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
                <h3 className="font-medium text-gray-900">Medications Dispensed</h3>
              </div>
              <span className="text-sm text-gray-500">
                {sale.items.filter(item => item.prescriptionRequired).length} prescription item(s)
              </span>
            </div>
            
            <div className="overflow-x-auto border border-gray-200 rounded-lg">
              <table className="min-w-full text-sm">
                <thead className="bg-blue-50">
                  <tr>
                    <th className="p-3 text-left font-semibold text-gray-900">Medication</th>
                    <th className="p-3 text-left font-semibold text-gray-900">Strength/Form</th>
                    <th className="p-3 text-left font-semibold text-gray-900">Batch/Expiry</th>
                    <th className="p-3 text-center font-semibold text-gray-900">Qty</th>
                    <th className="p-3 text-right font-semibold text-gray-900">Unit Price</th>
                    <th className="p-3 text-right font-semibold text-gray-900">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {sale.items.map((item, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="p-3">
                        <div className="font-medium">{item.productName}</div>
                        {item.genericName && (
                          <div className="text-xs text-gray-500">({item.genericName})</div>
                        )}
                        {item.prescriptionRequired && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800 mt-1">
                            Rx Required
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="font-medium">{item.strength}</div>
                        <div className="text-xs text-gray-500">{item.dosageForm}</div>
                      </td>
                      <td className="p-3">
                        <div className="text-sm">Batch: {item.batchNumber}</div>
                        <div className={`text-xs ${isExpired(item.expiryDate) ? 'text-red-600' : 'text-gray-500'}`}>
                          Exp: {new Date(item.expiryDate).toLocaleDateString()}
                          {isExpired(item.expiryDate) && " ⚠ Expired"}
                        </div>
                      </td>
                      <td className="p-3 text-center">{item.quantity}</td>
                      <td className="p-3 text-right">KES {item.unitPrice?.toFixed(2)}</td>
                      <td className="p-3 text-right font-medium">KES {item.lineTotal?.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Medical Notes */}
          {sale.note && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <h3 className="font-medium text-gray-900">Medical Notes & Instructions</h3>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-gray-700 whitespace-pre-wrap">{sale.note}</p>
              </div>
            </div>
          )}

          {/* Financial Summary */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2h6V6a2 2 0 012-2h4a2 2 0 012 2v4a2 2 0 01-2 2h-2v-2h2V6h-4v4h-2V6H4v4h2v2H4a2 2 0 01-2-2V6a2 2 0 012-2z" clipRule="evenodd" />
              </svg>
              <h3 className="font-medium text-gray-900">Financial Summary</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Subtotal</span>
                  <span className="font-medium">KES {sale.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">VAT (16%)</span>
                  <span className="font-medium text-yellow-600">KES {sale.vatAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center border-t border-gray-300 pt-3">
                  <span className="font-bold text-gray-900">Grand Total</span>
                  <span className="font-bold text-green-600">KES {sale.grandTotal.toFixed(2)}</span>
                </div>
              </div>
              
              <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Amount Paid</span>
                  <span className="font-medium">KES {sale.paidAmount.toFixed(2)}</span>
                </div>
                {sale.balanceDue > 0 ? (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Balance Due</span>
                    <span className="font-bold text-red-600">KES {sale.balanceDue.toFixed(2)}</span>
                  </div>
                ) : (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Change Given</span>
                    <span className="font-bold text-green-600">KES {sale.changeAmount.toFixed(2)}</span>
                  </div>
                )}
                {sale.paymentMethod && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Payment Method</span>
                    <span className="font-medium capitalize">{sale.paymentMethod}</span>
                  </div>
                )}
                {sale.paymentStatus && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Payment Status</span>
                    <span className={`font-bold ${
                      sale.paymentStatus === 'PAID' ? 'text-green-600' :
                      sale.paymentStatus === 'PARTIAL' ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {sale.paymentStatus}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons - Fixed at bottom */}
        <div className="border-t border-gray-200 p-6 flex-shrink-0 bg-gray-50">
          <div className="flex flex-wrap gap-3">
            {/* Invoice button - shown when balance is due */}
            {sale.balanceDue > 0 && (
              <>
                <button
                  onClick={() => generateSalePDF("invoice")}
                  className="flex-1 min-w-[150px] bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download Invoice
                </button>
                <button
                  onClick={() => shareSale("invoice")}
                  className="flex-1 min-w-[150px] bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  Share Invoice
                </button>
              </>
            )}
            
            {/* Receipt button - always shown */}
            <button
              onClick={() => generateSalePDF("receipt")}
              className="flex-1 min-w-[150px] bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Download Receipt
            </button>
            <button
              onClick={() => shareSale("receipt")}
              className="flex-1 min-w-[150px] bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              Share Receipt
            </button>
          </div>
          
          {/* Pharmacy Info */}
          <div className="mt-4 pt-4 border-t border-gray-300">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.974 6 7.5 6A1.5 1.5 0 019 7.5V8a2 2 0 004 0 2 2 0 011.523-1.943A5.977 5.977 0 0116 10c0 .34-.028.675-.083 1H15a2 2 0 00-2 2v2.197A5.973 5.973 0 0110 16v-2a2 2 0 00-2-2 2 2 0 01-2-2 2 2 0 00-1.668-1.973z" clipRule="evenodd" />
                </svg>
                <span>PCPB Licensed Pharmacy</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                <span>Location: Nairobi, Kenya</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}