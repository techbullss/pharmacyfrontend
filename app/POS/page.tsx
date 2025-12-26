"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, LogOutIcon, Pill, AlertTriangle, Clock, Calendar, Package } from "lucide-react";

// API types and service
interface VariantDetails {
  Form: any;
  Strength: any;
  Size?: string;
  Gauge?: string;
}

interface Item {
  variant?: VariantDetails;
  variants?: VariantDetails;
  productName?: string;
  name?: string;
  itemName?: string;
  quantity?: number;
  unitPrice?: number;
  price?: number;
  lineTotal?: number;
  total?: number;
}

interface CartItem {
  variant: { Size?: string; Gauge?: string; [key: string]: string | undefined };
  discountAmount: number;
  id: number;
  name: string;
  price: number;
  quantity: number;
  discount: number;
  soldAs: string;
  total: number;
  stock: number;
  buyingPrice: number;
  sellingPrice: number;
  variants: { [key: string]: string };
  batchNumber?: string;
  expiryDate?: string;
  prescriptionRequired?: boolean;
}

interface PaginatedResponse {
  content: DrugResponse[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

// Pharmacy-specific types
interface DrugResponse {
  id: number;
  drugName: string;
  brandName: string;
  genericName: string;
  category: string;
  drugType: string;
  dosageForm: string;
  strength: string;
  strengthUnit: string;
  packageSize: number;
  packageUnit: string;
  description: string;
  therapeuticClass: string;
  manufacturer: string;
  supplier: string;
  costPrice: number;
  sellingPrice: number;
  wholesalePrice: number;
  insuranceCovered: boolean;
  nhifCode: string;
  batchNumber: string;
  expiryDate: string;
  manufacturingDate: string;
  stockQuantity: number;
  reorderLevel: number;
  criticalLevel: number;
  locationInPharmacy: string;
  indications: string[];
  contraindications: string[];
  sideEffects: string[];
  precautions: string[];
  drugInteractions: string[];
  adultDosage: string;
  pediatricDosage: string;
  geriatricDosage: string;
  renalDoseAdjustment: string;
  hepaticDoseAdjustment: string;
  administrationRoute: string;
  administrationInstructions: string;
  frequency: string;
  duration: string;
  maxDailyDose: string;
  storageConditions: string;
  shelfLife: number;
  shelfLifeUnit: string;
  prescriptionRequired: boolean;
  schedule: string;
  regulatoryStatus: string;
  ndaNumber: string;
  pcpbNumber: string;
  imageUrls: string[];
  barcode: string;
  ndcCode: string;
  atcCode: string;
  isActive: boolean;
  lastUpdated: string;
  expiryStatus: 'SAFE' | 'NEAR_EXPIRY' | 'EXPIRED';
  stockStatus: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
}

const API_BASE_URL = "http://localhost:8080/api/pharmacy";

const posApi = {
  // Search drugs
  searchDrugs: async (keyword: string): Promise<DrugResponse[]> => {
    const response = await fetch(
      `${API_BASE_URL}/drugs/search?keyword=${encodeURIComponent(keyword)}`
    );
    if (!response.ok) throw new Error("Failed to search drugs");
    const data = await response.json();
    return data.content || data;
  },

  searchDrugsByCategory: async (category: string): Promise<DrugResponse[]> => {
    const response = await fetch(
      `${API_BASE_URL}/drugs/category/${encodeURIComponent(category)}`
    );
    if (!response.ok) throw new Error("Failed to search drugs by category");
    const data = await response.json();
    return data.content || data;
  },

  saveSale: async (saleData: unknown) => {
    const response = await fetch(`${API_BASE_URL}/sales`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(saleData),
    });
    if (!response.ok) throw new Error("Failed to save sale");
    return response.json();
  },

  // Get all drugs with pagination
  getDrugs: async (params?: { page?: number; size?: number }): Promise<PaginatedResponse> => {
    const queryParams = new URLSearchParams();
    
    if (params?.page !== undefined) {
      queryParams.append('page', params.page.toString());
    }
    if (params?.size !== undefined) {
      queryParams.append('size', params.size.toString());
    }
    
    const url = `${API_BASE_URL}/drugs${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch drugs");
    return response.json();
  },

  // Update drug stock
  updateDrugStock: async (id: number, newStock: number): Promise<void> => {
    const response = await fetch(
      `${API_BASE_URL}/drugs/${id}/stock?stockQuantity=${newStock}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
      }
    );
    if (!response.ok) throw new Error("Failed to update stock");
  },

  // Get low stock drugs
  getLowStockDrugs: async (): Promise<DrugResponse[]> => {
    const response = await fetch(`${API_BASE_URL}/drugs/low-stock`);
    if (!response.ok) throw new Error("Failed to get low stock drugs");
    return response.json();
  },

  // Get near expiry drugs
  getNearExpiryDrugs: async (days: number = 30): Promise<DrugResponse[]> => {
    const response = await fetch(`${API_BASE_URL}/drugs/near-expiry?days=${days}`);
    if (!response.ok) throw new Error("Failed to get near-expiry drugs");
    return response.json();
  },

  // Get expired drugs
  getExpiredDrugs: async (): Promise<DrugResponse[]> => {
    const response = await fetch(`${API_BASE_URL}/drugs/expired`);
    if (!response.ok) throw new Error("Failed to get expired drugs");
    return response.json();
  },
};

export default function PharmacyPOSComponent() {
  const [drugs, setDrugs] = useState<DrugResponse[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "mpesa" | "bank" | "insurance" | "nhif">(
    "cash"
  );
  
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [patientInfo, setPatientInfo] = useState({
    age: "",
    condition: "",
    prescriptionNumber: "",
    doctorName: "",
    insuranceProvider: ""
  });
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [amountPaid, setAmountPaid] = useState(0);
  const [activeCategory, setActiveCategory] = useState(0);
  const [cartNote, setCartNote] = useState("");
  const [lastSale, setLastSale] = useState<any>(null);
  const [showPrescriptionAlert, setShowPrescriptionAlert] = useState(false);
  const [prescriptionVerified, setPrescriptionVerified] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const searchTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Pharmacy-specific categories
  const pharmacyCategories = [
    "All",
    "Analgesics",
    "Antibiotics",
    "Antihypertensives",
    "Antidiabetics",
    "Antidepressants",
    "Antacids",
    "Vitamins & Supplements",
    "First Aid",
    "Personal Care",
    "Pediatric",
    "Geriatric",
    "Cardiovascular",
    "Respiratory",
    "Dermatological",
    "Ophthalmic",
    "OTC",
    "Prescription Only"
  ];

  useEffect(() => {
    loadInitialDrugs();
  }, [itemsPerPage, currentPage]);
// Removed duplicate checkExpiryStatus function to resolve redeclaration error.



  const updatePrice = (id: number, newPrice: number) => {
    if (newPrice < 0) return;
    
    setCart(
      cart.map((item) => {
        if (item.id === id) {
          const maxAllowedDiscount = newPrice * 0.05;
          const discountAmount = Math.min(
            item.discountAmount || 0,
            maxAllowedDiscount * item.quantity
          );
          
          const updatedItem = {
            ...item,
            price: newPrice,
            discountAmount,
            total: (newPrice * item.quantity) - discountAmount
          };
          return updatedItem;
        }
        return item;
      })
    );
  };

  const loadInitialDrugs = async () => {
    try {
      const response = await posApi.getDrugs({
        page: currentPage - 1,
        size: itemsPerPage
      });
      setDrugs(response.content);
      setTotalItems(response.totalElements);
      setTotalPages(response.totalPages);
    } catch (error) {
      console.error("Error loading drugs:", error);
    }
  };

  useEffect(() => {
    if (searchTerm.trim() === "" && activeCategory === 0) {
      loadDrugs();
    }
  }, [currentPage, itemsPerPage]);

  const loadDrugs = async () => {
    try {
      const response = await posApi.getDrugs({
        page: currentPage - 1,
        size: itemsPerPage
      });
      setDrugs(response.content);
      setTotalItems(response.totalElements);
      setTotalPages(response.totalPages);
    } catch (error) {
      console.error("Error loading drugs:", error);
    }
  };

  const validatePhoneNumber = (phone: string) => {
    const regex = /^(07|01)\d{8}$/;
    return regex.test(phone);
  };

  // Auto-search
  useEffect(() => {
    if (searchTerm.trim() === "") {
      if (activeCategory === 0) {
        loadDrugs();
      }
      return;
    }

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    searchTimeoutRef.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await posApi.searchDrugs(searchTerm);
        setDrugs(results);
        setCurrentPage(1);
        setTotalPages(0);
      } catch (err) {
        window.showToast("Failed to search drugs", "error");
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [searchTerm, activeCategory]);

  const addToCart = (drug: DrugResponse) => {
    // Check if drug requires prescription
    if (drug.prescriptionRequired && !prescriptionVerified) {
      setShowPrescriptionAlert(true);
      return;
    }

    const existingItem = cart.find((item) => item.id === drug.id);

    if (existingItem) {
      if (existingItem.quantity < drug.stockQuantity) {
        setCart(
          cart.map((item) =>
            item.id === drug.id
              ? {
                  ...item,
                  quantity: item.quantity + 1,
                  total:
                    item.price * (item.quantity + 1) -
                    ((item.price * (item.quantity + 1)) * item.discount) / 100,
                }
              : item
          )
        );
      } else {
        window.showToast(`Only ${drug.stockQuantity} ${drug.packageUnit} available in stock`, "error");
      }
    } else {
      if (drug.stockQuantity > 0) {
        setCart([
          ...cart,
          {
            id: drug.id,
            name: drug.drugName,
            price: drug.sellingPrice,
            quantity: 1,
            discount: 0,
            soldAs: drug.packageUnit,
            total: drug.sellingPrice,
            stock: drug.stockQuantity,
            discountAmount: 0,
            buyingPrice: drug.costPrice,
            sellingPrice: drug.sellingPrice,
            variant: { 
              Strength: `${drug.strength}${drug.strengthUnit}`,
              Form: drug.dosageForm 
            },
            variants: {},
            batchNumber: drug.batchNumber,
            expiryDate: drug.expiryDate,
            prescriptionRequired: drug.prescriptionRequired
          },
        ]);
      } else {
        window.showToast("This drug is out of stock", "error");
      }
    }
  };

  const updateQuantity = (id: number, newQuantity: number) => {
    const item = cart.find((i) => i.id === id);
    if (!item) return;

    if (isNaN(newQuantity) || newQuantity === null) {
      return;
    }

    if (newQuantity < 0) {
      newQuantity = 0;
    }

    if (newQuantity > item.stock) {
      window.showToast(`Only ${item.stock} ${item.soldAs} available in stock`, "error");
      return;
    }

    setCart(
      cart.map((i) =>
        i.id === id
          ? {
              ...i,
              quantity: newQuantity,
              total: newQuantity > 0 
                ? parseFloat((i.price * newQuantity - (i.discountAmount || 0)).toFixed(2))
                : 0,
            }
          : i
      )
    );
  };

  const handleQuantityKeyPress = (e: React.KeyboardEvent, id: number, currentQty: number) => {
    if (e.key === 'Enter') {
      const input = e.target as HTMLInputElement;
      const value = parseFloat(input.value);
      
      if (value === 0) {
        if (window.confirm("Do you want to remove this item from cart?")) {
          removeFromCart(id);
        } else {
          updateQuantity(id, currentQty || 0.01);
        }
      }
    }
  };

  const updateDiscount = (id: number, discountAmount: number) => {
    setCart(
      cart.map((item) => {
        if (item.id === id) {
          const maxAllowedDiscount = item.price * 0.05;
          
          if (discountAmount > maxAllowedDiscount * item.quantity) {
            window.showToast(
              `Discount cannot exceed 5% of the current price (KES ${maxAllowedDiscount.toFixed(2)} per item)`, 
              "error"
            );
            discountAmount = maxAllowedDiscount * item.quantity;
          }

          const discountedTotal = (item.price * item.quantity) - discountAmount;

          return {
            ...item,
            discountAmount,
            total: discountedTotal,
          };
        }
        return item;
      })
    );
  };

  const removeFromCart = (id: number) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + item.total, 0);
  };

  const totalAmount = calculateTotal();
  const changeAmount = amountPaid - totalAmount;

  const handleCategoryClick = async (index: number, category: string) => {
    setActiveCategory(index);
    setCurrentPage(1);
    
    if (category === "All") {
      loadDrugs();
      return;
    }
    try {
      const data = await posApi.searchDrugsByCategory(category);
      setDrugs(data);
      setTotalPages(0);
    } catch (err) {
      console.error(err);
    }
  };

 const printReceipt = (sale: any) => {
  const receiptWindow = window.open("", "PRINT", "height=600,width=400");
  if (!receiptWindow) return;

  // Extract the sale from the response structure
  const saleData = sale?.sale || sale;
  const saleDate = saleData?.saleDate || new Date().toISOString();
  const items = saleData?.items || [];
  const total = saleData?.totalAmount || 0;
  const vatAmount = saleData?.vatAmount || total * 0.16;
  const grandTotal = saleData?.grandTotal || total + vatAmount;
  const paid = saleData?.paidAmount || 0;
  const change = saleData?.change || 0;
  const note = saleData?.note || "";
  
  const createdAt = new Date(saleDate).toLocaleString();

  receiptWindow.document.write(
    '<html><head><title>Pharmacy Receipt</title></head><body>'
  );

  // Pharmacy header
  receiptWindow.document.write(
    `<h1 style="text-align:center;">Pharmacy POS</h1>
     <h3 style="text-align:center;">Medication Dispensing Receipt</h3>
     <p style="text-align:center;">License: PCPB-XXXX-XXXX</p>
     <p style="text-align:center;">Pharmacist: Registered Practitioner</p>`
  );

  receiptWindow.document.write(`<h2 style="text-align:center;">PHARMACY RECEIPT</h2>`);
  receiptWindow.document.write(`<p><b>Receipt #:</b> PH-${saleData?.id || 'N/A'}</p>`);
  receiptWindow.document.write(`<p><b>Date/Time:</b> ${createdAt}</p>`);
  if (saleData?.customerName) receiptWindow.document.write(`<p><b>Patient:</b> ${saleData.customerName}</p>`);
  if (saleData?.customerPhone) receiptWindow.document.write(`<p><b>Contact:</b> ${saleData.customerPhone}</p>`);
  if (note) receiptWindow.document.write(`<p><b>Instructions:</b> ${note}</p>`);

  receiptWindow.document.write("<hr/>");
  
  if (items.length > 0) {
    receiptWindow.document.write(
      '<table border="1" cellspacing="0" cellpadding="4" width="100%">'
    );
    receiptWindow.document.write(
      "<tr><th>Medication</th><th>Qty</th><th>Price</th><th>Total</th></tr>"
    );

    items.forEach((item: any) => {
      const name = item.productName || item.name || "-";
      const genericName = item.genericName || "";
      const displayName = genericName ? `${name} (${genericName})` : name;
      const qty = item.quantity || 1;
      const unit = item.unitPrice || item.price || 0;
      const line = item.lineTotal || item.total || unit * qty;
      const soldAs = item.packageUnit || "";

      receiptWindow.document.write(
        `<tr>
          <td>${displayName}</td>
          <td>${qty} ${soldAs}</td>
          <td>KES ${Number(unit).toFixed(2)}</td>
          <td>KES ${Number(line).toFixed(2)}</td>
        </tr>`
      );
    });

    receiptWindow.document.write("</table>");
  } else {
    receiptWindow.document.write('<p style="text-align:center; color: red;">No medications listed</p>');
  }
  
  receiptWindow.document.write(`<p><b>Subtotal:</b> KES ${Number(total).toFixed(2)}</p>`);
  receiptWindow.document.write(`<p><b>VAT (16%):</b> KES ${vatAmount.toFixed(2)}</p>`);
  receiptWindow.document.write(`<p><b>Grand Total:</b> KES ${grandTotal.toFixed(2)}</p>`);
  receiptWindow.document.write(`<p><b>Paid:</b> KES ${Number(paid).toFixed(2)}</p>`);
  receiptWindow.document.write(`<p><b>Change:</b> KES ${Math.abs(change).toFixed(2)}</p>`);
  
  receiptWindow.document.write("<hr/>");
  receiptWindow.document.write(
    `<p style="text-align:center;margin-top:20px;"><b>IMPORTANT MEDICATION INFORMATION</b></p>
     <p style="font-size:11px;">1. Store medications as directed on packaging</p>
     <p style="font-size:11px;">2. Complete the prescribed course</p>
     <p style="font-size:11px;">3. Report any adverse reactions immediately</p>
     <p style="font-size:11px;">4. Keep out of reach of children</p>
     <p style="font-size:11px;">5. Do not share medications</p>`
  );
  receiptWindow.document.write(
    `<p style="text-align:center;margin-top:20px;">Thank you for choosing our pharmacy!</p>
     <p style="text-align:center;font-size:11px;">For questions: Contact your pharmacist</p>
     <p style="text-align:center;font-size:11px;">PCPB License No: XXXX-XXXX</p>`
  );

  receiptWindow.document.write("</body></html>");
  receiptWindow.document.close();
  receiptWindow.focus();
  receiptWindow.print();
};

const printInvoice = (sale: any) => {
  const win = window.open("", "PRINT", "height=600,width=400");
  if (!win) return;

  // Extract the sale from the response structure
  const saleData = sale?.sale || sale;
  const saleDate = saleData?.saleDate || new Date().toISOString();
  const items = saleData?.items || [];
  const total = saleData?.totalAmount || 0;
  const vatAmount = saleData?.vatAmount || total * 0.16;
  const grandTotal = saleData?.grandTotal || total + vatAmount;
  const paid = saleData?.paidAmount || 0;
  const change = saleData?.change || 0;
  const balanceDue = Math.max(0, grandTotal - paid);
  const note = saleData?.note || "";
  
  const createdAt = new Date(saleDate).toLocaleString();

  win.document.write('<html><head><title>Pharmacy Invoice</title></head><body>');
  
  win.document.write(
    `<h1 style="text-align:center;">Pharmacy POS</h1>
     <h3 style="text-align:center;">Medical Invoice</h3>
     <p style="text-align:center;">PCPB Licensed Pharmacy</p>`
  );
  
  win.document.write("<h2 style='text-align:center;'>MEDICAL INVOICE</h2>");
  win.document.write(`<p><b>Invoice #:</b> PH-${saleData?.id || 'N/A'}</p>`);
  win.document.write(`<p><b>Date/Time:</b> ${createdAt}</p>`);
  if (saleData?.customerName) win.document.write(`<p><b>Patient:</b> ${saleData.customerName}</p>`);
  if (saleData?.customerPhone) win.document.write(`<p><b>Contact:</b> ${saleData.customerPhone}</p>`);
  
  // Patient Information
  if (saleData?.patientInfo) {
    win.document.write(`<p><b>Age:</b> ${saleData.patientInfo.age || 'N/A'}</p>`);
    if (saleData.patientInfo.condition) win.document.write(`<p><b>Condition:</b> ${saleData.patientInfo.condition}</p>`);
    if (saleData.patientInfo.doctorName) win.document.write(`<p><b>Doctor:</b> ${saleData.patientInfo.doctorName}</p>`);
  }
  
  if (note) win.document.write(`<p><b>Medical Notes:</b> ${note}</p>`);
  
  win.document.write("<hr/>");
  
  if (items.length > 0) {
    win.document.write('<table border="1" cellspacing="0" cellpadding="4" width="100%">');
    win.document.write("<tr><th>Medication</th><th>Strength/Form</th><th>Batch</th><th>Expiry</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr>");

    items.forEach((item: any) => {
      const name = item.productName || item.name || "-";
      const genericName = item.genericName || "";
      const displayName = genericName ? `${name} (${genericName})` : name;
      const qty = item.quantity || 1;
      const unit = item.unitPrice || item.price || 0;
      const line = item.lineTotal || item.total || unit * qty;
      const strength = item.strength || "-";
      const dosageForm = item.dosageForm || "";
      const strengthForm = dosageForm ? `${strength} ${dosageForm}` : strength;
      const batchNumber = item.batchNumber || "-";
      const expiryDate = item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : "-";
      const soldAs = item.packageUnit || "";

      win.document.write(
        `<tr>
          <td>${displayName}</td>
          <td>${strengthForm}</td>
          <td>${batchNumber}</td>
          <td>${expiryDate}</td>
          <td>${qty} ${soldAs}</td>
          <td>KES ${Number(unit)?.toFixed(2)}</td>
          <td>KES ${Number(line)?.toFixed(2)}</td>
        </tr>`
      );
    });

    win.document.write("</table>");
  } else {
    win.document.write('<p style="text-align:center; color: red;">No medications listed</p>');
  }
  
  // Financial Summary
  win.document.write("<hr/>");
  win.document.write(`<p><b>Subtotal:</b> KES ${Number(total).toFixed(2)}</p>`);
  win.document.write(`<p><b>VAT (16%):</b> KES ${vatAmount.toFixed(2)}</p>`);
  win.document.write(`<p><b>Grand Total:</b> KES ${grandTotal.toFixed(2)}</p>`);
  win.document.write(`<p><b>Amount Paid:</b> KES ${Number(paid).toFixed(2)}</p>`);
  
  if (balanceDue > 0) {
    win.document.write(`<p><b>Balance Due:</b> KES ${balanceDue.toFixed(2)}</p>`);
  } else {
    win.document.write(`<p><b>Change Given:</b> KES ${Math.abs(change).toFixed(2)}</p>`);
  }
  
  if (saleData?.paymentMethod) {
    win.document.write(`<p><b>Payment Method:</b> ${saleData.paymentMethod.toUpperCase()}</p>`);
  }
  
  if (saleData?.prescriptionVerified) {
    win.document.write(`<p><b>Prescription Verified:</b> ✓ Yes</p>`);
  }
  
  win.document.write("<hr/>");
  
  // Pharmacy Information and Terms
  win.document.write(`
    <div style="font-size: 10px; margin-top: 20px;">
      <p><b>Payment Terms:</b> Due upon receipt</p>
      <p><b>Authorized by:</b> _______________________</p>
      <p><b>Pharmacist Signature:</b> _______________________</p>
      
      <div style="border-top: 1px dashed #ccc; margin-top: 15px; padding-top: 10px;">
        <p style="text-align: center;"><b>IMPORTANT MEDICATION INFORMATION</b></p>
        <ul style="font-size: 9px; padding-left: 15px;">
          <li>Take medications exactly as prescribed by your doctor</li>
          <li>Complete the full course even if you feel better</li>
          <li>Store medications in a cool, dry place away from children</li>
          <li>Report any adverse reactions immediately</li>
          <li>Do not share your medications with others</li>
        </ul>
      </div>
      
      <p style="text-align: center; margin-top: 15px;">
        <b>Thank you for choosing our pharmacy!</b><br/>
        For questions or concerns, contact your pharmacist<br/>
        PCPB License: PHARM-XXXX-XXXX • VAT Registered: Yes
      </p>
    </div>
  `);
  
  win.document.write("</body></html>");

  win.document.close();
  win.focus();
  win.print();
};

const getSaleValues = (sale: any) => {
  console.log("Processing sale for printing:", sale);
  
  // Extract the sale data from response
  const saleData = sale?.sale || sale;
  
  const saleDate = saleData?.saleDate || new Date().toISOString();
  const items = saleData?.items || [];
  const total = saleData?.totalAmount || 0;
  const paid = saleData?.paidAmount || 0;
  const change = saleData?.change || 0;
  const note = saleData?.note || "";
  
  console.log("Extracted values:", { saleDate, items, total, paid, change, note });
  
  return { saleDate, items, total, paid, change, note };
};

  const processPayment = async () => {
    const total = calculateTotal();
    const paid = amountPaid || 0;
    const change = paid - total;
    
    // Check for prescription-required drugs without verification
    const hasPrescriptionDrugs = cart.some(item => item.prescriptionRequired);
    if (hasPrescriptionDrugs && !prescriptionVerified) {
      window.showToast("Prescription-required drugs need verification", "error");
      setShowPrescriptionAlert(true);
      return;
    }

    // Require patient info for prescription drugs
    if (hasPrescriptionDrugs) {
      if (!customerName.trim() || !patientInfo.age || !patientInfo.condition) {
        window.showToast("Patient information required for prescription drugs", "error");
        return;
      }
    }

    // Require customer info if underpaid
    if (change < 0) {
      if (!customerName.trim()) {
        window.showToast("Customer name is required if balance is due", "error");
        return;
      }
      if (!validatePhoneNumber(customerPhone)) {
        window.showToast("Valid customer phone number is required if balance is due", "error");
        return;
      }
    }

    setIsProcessing(true);

    try {
      let balanceDue = 0;
      if (change < 0) {
        balanceDue = -change;
      }

      // Update stock for each drug
      for (const item of cart) {
        const newStock = item.stock - item.quantity;
        await posApi.updateDrugStock(item.id, newStock);
      }

      // Save pharmacy sale
      const saleData = {
        customerName,
        customerPhone,
        patientInfo,
        paymentMethod,
        totalAmount: total,
        amountPaid: paid,
        changeAmount: balanceDue,
        note: cartNote,
        prescriptionVerified,
        items: cart.map((item) => ({
          productId: item.id,
          name: item.name,
          strength: item.variant?.Strength,
          dosageForm: item.variant?.Form,
          price: item.price,
          quantity: item.quantity,
          discountAmount: item.discountAmount || 0,
          total: item.price * item.quantity - (item.discountAmount || 0),
          batchNumber: item.batchNumber,
          expiryDate: item.expiryDate,
          prescriptionRequired: item.prescriptionRequired
        })),
      };

      const savedSale = await posApi.saveSale(saleData);
      setLastSale(savedSale);
console.log("Sale saved:", savedSale);
      // Print invoice if balance due, else receipt
      if (change < 0) {
        printInvoice(savedSale);
      } else {
        printReceipt(savedSale);
      }

      window.showToast(`Payment processed successfully!${change > 0 ? ` Change: KES ${change.toFixed(2)}` : ""}`, "success");

      // Reset
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      setPatientInfo({
        age: "",
        condition: "",
        prescriptionNumber: "",
        doctorName: "",
        insuranceProvider: ""
      });
      setAmountPaid(0);
      setCartNote("");
      setPrescriptionVerified(false);
    } catch (error) {
      console.error("Error processing payment:", error);
      window.showToast(`Payment failed!${change > 0 ? ` Change: KES ${change.toFixed(2)}` : ""}`, "error");
    } finally {
      setIsProcessing(false);
    }
  };

  const checkExpiryStatus = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { status: 'EXPIRED', color: 'text-red-600 bg-red-50', label: 'Expired' };
    if (diffDays <= 30) return { status: 'NEAR_EXPIRY', color: 'text-yellow-600 bg-yellow-50', label: 'Expiring Soon' };
    return { status: 'SAFE', color: 'text-green-600 bg-green-50', label: 'Valid' };
  };

  const checkStockStatus = (stock: number, criticalLevel: number) => {
    if (stock === 0) return { status: 'OUT_OF_STOCK', color: 'text-red-600 bg-red-50', label: 'Out of Stock' };
    if (stock <= criticalLevel) return { status: 'LOW_STOCK', color: 'text-orange-600 bg-orange-50', label: 'Low Stock' };
    return { status: 'IN_STOCK', color: 'text-green-600 bg-green-50', label: 'In Stock' };
  };

  return (
    <div className="lg:p-2">
      {/* Prescription Alert Modal */}
      {showPrescriptionAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-8 h-8 text-yellow-500" />
              <h3 className="text-lg font-semibold">Prescription Required</h3>
            </div>
            <p className="text-gray-600 mb-4">
              This medication requires a valid prescription. Please verify the prescription details.
            </p>
            <div className="space-y-3 mb-6">
              <input
                type="text"
                placeholder="Prescription Number"
                value={patientInfo.prescriptionNumber}
                onChange={(e) => setPatientInfo({...patientInfo, prescriptionNumber: e.target.value})}
                className="w-full px-3 py-2 border rounded-md"
              />
              <input
                type="text"
                placeholder="Doctor's Name"
                value={patientInfo.doctorName}
                onChange={(e) => setPatientInfo({...patientInfo, doctorName: e.target.value})}
                className="w-full px-3 py-2 border rounded-md"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setPrescriptionVerified(true);
                  setShowPrescriptionAlert(false);
                }}
                className="flex-1 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Verify & Continue
              </button>
              <button
                onClick={() => setShowPrescriptionAlert(false)}
                className="flex-1 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-4 w-full justify-between flex">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition underline"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Go back to Dashboard</span>
        </Link>
        <div>
          <Link href="/" className="flex text-indigo-600 items-center gap-2 font-medium hover:text-blue-600 transition">
            <LogOutIcon className="w-5 h-5" />
            <span>Logout</span>
          </Link>
        </div>
      </div>

      {/* Outer container */}
      <div className="bg-white rounded-2xl grid grid-cols-1 lg:grid-cols-4 gap-2">
        {/* Left side: Drugs */}
        <div className="lg:col-span-2 flex flex-col">
          {/* Search + Categories */}
          <div className="mb-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center gap-2">
                <Pill className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-semibold text-gray-900">Pharmacy Drugs</h2>
              </div>
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Search by drug name, generic name, or condition..."
                  className="w-full pl-10 pr-4 py-2 border rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 text-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg
                    className="h-5 w-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
              {pharmacyCategories.map((category, index) => (
                <button
                  key={index}
                  onClick={() => handleCategoryClick(index, category)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                    activeCategory === index
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Drugs grid */}
          <div className="flex-1">
            {isSearching ? (
              <div className="flex justify-center items-center h-40">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-3 max-h-[32rem] overflow-y-auto pr-2">
  {drugs.map((drug) => {
    const expiryStatus = checkExpiryStatus(drug.expiryDate);
    const stockStatus = checkStockStatus(drug.stockQuantity, drug.criticalLevel);
    
    return (
      <div
        key={drug.id}
        onClick={() => addToCart(drug)}
        className={`relative flex flex-col justify-between bg-gradient-to-br from-blue-50 to-teal-50 border rounded-lg p-3 shadow-sm hover:shadow-lg hover:scale-[1.02] transition-all duration-200 cursor-pointer group ${
          drug.prescriptionRequired 
            ? 'border-l-3 border-l-teal-500 ring-1 ring-teal-100' 
            : 'border-blue-100'
        }`}
      >
        {/* Prescription Badge */}
        {drug.prescriptionRequired && (
          <div className="absolute -top-2 -right-2">
            <span className="inline-flex items-center justify-center w-8 h-8 bg-teal-500 text-white text-xs font-bold rounded-full shadow-md">
              Rx
            </span>
          </div>
        )}

        {/* Top Section - Drug Info */}
        <div className="mb-2">
          <div className="flex items-start justify-between mb-1">
            <h3 className="text-sm font-bold text-blue-800 line-clamp-1 pr-6">
              {drug.drugName}
            </h3>
          </div>
          
          <p className="text-xs text-blue-600 mb-2 line-clamp-1">
            {drug.genericName}
          </p>
          
          {/* Strength & Form */}
          <div className="flex items-center gap-1 mb-2">
            <span className="inline-flex items-center px-2 py-0.5 bg-white border border-blue-200 rounded text-xs font-medium text-blue-700">
              <Pill className="w-3 h-3 mr-1" />
              {drug.strength}{drug.strengthUnit}
            </span>
            <span className="text-xs text-blue-500 bg-blue-100 px-2 py-0.5 rounded">
              {drug.dosageForm}
            </span>
          </div>
          
          {/* Package Info */}
          <div className="flex items-center text-xs text-blue-500 mb-1">
            <Package className="w-3 h-3 mr-1" />
            <span>{drug.packageSize} {drug.packageUnit}</span>
          </div>
          
          {/* Category */}
          <div className="inline-block">
            <span className="text-xs text-blue-400 bg-blue-50 px-2 py-0.5 rounded">
              {drug.category || 'General'}
            </span>
          </div>
        </div>

        {/* Middle Section - Status Indicators */}
        <div className="flex items-center justify-between mb-3">
          {/* Stock Status */}
          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${stockStatus.color} border border-white shadow-sm`}>
            <div className={`w-2 h-2 rounded-full mr-1.5 ${
              stockStatus.status === 'OUT_OF_STOCK' ? 'bg-red-500' :
              stockStatus.status === 'LOW_STOCK' ? 'bg-yellow-500' :
              'bg-green-500'
            }`}></div>
            {drug.stockQuantity}
          </div>
          
          {/* Expiry Status */}
          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${expiryStatus.color} border border-white shadow-sm`}>
            <Calendar className="w-3 h-3 mr-1" />
            {expiryStatus.label}
          </div>
        </div>

        {/* Bottom Section - Price & Action */}
        <div className="flex items-center justify-between pt-2 border-t border-blue-100">
          <div className="flex flex-col">
            <span className="text-xs text-blue-500">Price</span>
            <span className="text-sm font-bold text-teal-700">
              KES {drug.sellingPrice.toFixed(2)}
            </span>
          </div>
          
          {/* Add to Cart Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              addToCart(drug);
            }}
            disabled={drug.stockQuantity <= 0}
            className={`flex items-center justify-center w-8 h-8 rounded-full transition-all ${
              drug.stockQuantity > 0
                ? 'bg-teal-500 hover:bg-teal-600 text-white shadow-md hover:shadow-lg hover:scale-110'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
            title={drug.stockQuantity > 0 ? "Add to cart" : "Out of stock"}
          >
            <svg 
              className="w-4 h-4" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              {drug.stockQuantity > 0 ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              )}
            </svg>
          </button>
        </div>

        {/* Hover Effect Indicator */}
        <div className="absolute inset-0 border-2 border-transparent group-hover:border-teal-300 rounded-lg transition-colors duration-200 pointer-events-none"></div>
      </div>
    );
  })}

  {drugs.length === 0 && (
    <div className="col-span-full text-center py-12">
      <div className="inline-flex flex-col items-center">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
          <Pill className="w-8 h-8 text-blue-400" />
        </div>
        <p className="text-blue-500 font-medium">No medications found</p>
        <p className="text-blue-300 text-sm mt-1">Try a different search or category</p>
      </div>
    </div>
  )}
</div>

                {/* Pagination Controls */}
                {totalPages > 1 && activeCategory === 0 && (
                  <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 mt-4">
                    <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm text-gray-700">
                          Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                          <span className="font-medium">
                            {Math.min(currentPage * itemsPerPage, totalItems)}
                          </span> of{' '}
                          <span className="font-medium">{totalItems}</span> drugs
                        </p>
                      </div>
                      <div>
                        <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                          <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className={`relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 ${
                              currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                          >
                            <span className="sr-only">Previous</span>
                            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                              <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                            </svg>
                          </button>

                          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                            let pageNum;
                            if (totalPages <= 5) {
                              pageNum = i + 1;
                            } else if (currentPage <= 3) {
                              pageNum = i + 1;
                            } else if (currentPage >= totalPages - 2) {
                              pageNum = totalPages - 4 + i;
                            } else {
                              pageNum = currentPage - 2 + i;
                            }

                            return (
                              <button
                                key={pageNum}
                                onClick={() => setCurrentPage(pageNum)}
                                className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${
                                  currentPage === pageNum
                                    ? 'z-10 bg-blue-600 text-white focus:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'
                                    : 'text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0'
                                }`}
                              >
                                {pageNum}
                              </button>
                            );
                          })}

                          <button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                            className={`relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 ${
                              currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                          >
                            <span className="sr-only">Next</span>
                            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                              <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </nav>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right side: Cart */}
        <div className="bg-gray-50 rounded-2xl lg:col-span-2 flex flex-col">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Pharmacy Cart</h2>

          {/* Patient Information */}
          <div className="mb-4 bg-white p-3 rounded-lg border">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Patient Information</h3>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Patient Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="px-2 py-1 border rounded text-sm"
              />
              <input
                type="tel"
                placeholder="Phone (07XX XXX XXX)"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                maxLength={10}
                className="px-2 py-1 border rounded text-sm"
              />
              <input
                type="text"
                placeholder="Age"
                value={patientInfo.age}
                onChange={(e) => setPatientInfo({...patientInfo, age: e.target.value})}
                className="px-2 py-1 border rounded text-sm"
              />
              <input
                type="text"
                placeholder="Condition"
                value={patientInfo.condition}
                onChange={(e) => setPatientInfo({...patientInfo, condition: e.target.value})}
                className="px-2 py-1 border rounded text-sm"
              />
            </div>
          </div>

          {/* Cart items */}
          <div className="flex-1 overflow-y-auto max-h-[20rem] border rounded-lg bg-white mb-3">
            {cart.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Cart is empty</p>
            ) : (
              <table className="min-w-full text-sm">
                <thead className="bg-gray-100 sticky top-0">
                  <tr>
                    <th className="px-2 py-2 text-left text-xs text-gray-500 uppercase">Medication</th>
                    <th className="px-2 py-2 text-left text-xs text-gray-500 uppercase">Qty</th>
                    <th className="px-2 py-2 text-left text-xs text-gray-500 uppercase">Price</th>
                    <th className="px-2 py-2 text-left text-xs text-gray-500 uppercase">Disc</th>
                    <th className="px-2 py-2 text-left text-xs text-gray-500 uppercase">Total</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {cart.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-2 py-1">
                        <div>
                          <div className="font-medium">{item.name}</div>
                          <div className="text-xs text-gray-500">
                            {item.variant?.Strength} | {item.variant?.Form}
                          </div>
                          {item.prescriptionRequired && (
                            <span className="text-xs text-yellow-600">(Rx)</span>
                          )}
                        </div>
                      </td>
                      <td className="px-2 py-1">
                        <div className="flex items-center">
                          <input
                            type="number"
                            step="any"
                            min=""
                            value={item.quantity}
                            onChange={(e) => {
                              const value = e.target.value;
                              if (value === '') {
                                updateQuantity(item.id, 0);
                              } else {
                                const numValue = parseFloat(value);
                                if (!isNaN(numValue)) {
                                  updateQuantity(item.id, numValue);
                                }
                              }
                            }}
                            onBlur={(e) => {
                              if (e.target.value === '' || parseFloat(e.target.value) < 0) {
                                updateQuantity(item.id, 0.01);
                              }
                            }}
                            className="w-20 px-2 py-1 border rounded text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Qty"
                          />
                          <p className="ml-2 text-xs text-gray-500">{item.soldAs}</p>
                        </div>
                      </td>
                      <td className="px-2 py-1">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.price}
                          onChange={(e) => updatePrice(item.id, parseFloat(e.target.value) || 0)}
                          className="w-20 px-2 py-1 border rounded text-sm text-center focus:outline-none focus:ring focus:ring-blue-300"
                        />
                      </td>
                      <td className="px-2 py-1">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max={item.price * item.quantity}
                          value={item.discountAmount || 0}
                          onChange={(e) =>
                            updateDiscount(item.id, parseFloat(e.target.value) || 0)
                          }
                          className="w-16 px-1 py-0.5 border rounded text-xs"
                        />
                      </td>
                      <td className="px-2 py-1 font-medium text-gray-700">
                        KES{" "}
                        {(
                          item.price * item.quantity -
                          (item.discountAmount || 0)
                        ).toFixed(2)}
                      </td>
                      <td className="px-2 py-1">
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-500 hover:text-red-700 text-xs font-medium"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Cart note */}
          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Medical Notes / Instructions
            </label>
            <textarea
              value={cartNote}
              onChange={(e) => setCartNote(e.target.value)}
              className="w-full px-3 py-2 border rounded-md text-sm"
              placeholder="Add dosage instructions or medical notes..."
            />
          </div>

          {/* Totals + payment */}
          {cart.length > 0 && (
            <div className="mt-auto space-y-3">
              <div className="flex justify-between text-base font-semibold">
                <span>Subtotal:</span>
                <span>KES {totalAmount.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span>VAT (16%):</span>
                <span>KES {(totalAmount * 0.16).toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Grand Total:</span>
                <span className="text-blue-700">KES {(totalAmount * 1.16).toFixed(2)}</span>
              </div>

              {/* Payment Method */}
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as "cash" | "mpesa" | "bank" | "insurance" | "nhif")
                }
                className="w-full px-3 py-2 border rounded-md text-sm"
              >
                <option value="cash">Cash</option>
                <option value="mpesa">M-Pesa</option>
                <option value="bank">Bank Transfer</option>
                <option value="insurance">Insurance</option>
                <option value="nhif">NHIF</option>
              </select>

              {/* Amount Paid */}
              <div>
                <input
                  type="number"
                  placeholder="Amount Paid (KES)"
                  value={amountPaid}
                  onChange={(e) =>
                    setAmountPaid(parseFloat(e.target.value) || 0)
                  }
                  className="w-full px-3 py-2 border rounded-md text-sm"
                />
                {changeAmount > 0 && (
                  <p className="text-sm text-green-600 mt-1">
                    Change: KES {changeAmount.toFixed(2)}
                  </p>
                )}
                {changeAmount < 0 && (
                  <p className="text-sm text-red-600 mt-1">
                    Balance Due: KES {"-" + (changeAmount).toFixed(2)}
                  </p>
                )}
              </div>

              {/* Process Payment */}
              <button
                onClick={processPayment}
                disabled={
                  isProcessing ||
                  cart.length === 0 ||
                  (changeAmount < 0 &&
                    (!customerName.trim() || !customerPhone.trim()))
                }
                className={`w-full py-3 rounded-lg text-white font-semibold transition ${
                  isProcessing
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {isProcessing
                  ? "Processing..."
                  : `Dispense Medication (KES ${(totalAmount * 1.16).toFixed(2)})`}
              </button>

              {/* Reprint */}
              {lastSale && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => printReceipt(lastSale)}
                    className="py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium"
                  >
                    Reprint Receipt
                  </button>
                  <button
                    onClick={() => printInvoice(lastSale)}
                    className="py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
                  >
                    Reprint Invoice
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}