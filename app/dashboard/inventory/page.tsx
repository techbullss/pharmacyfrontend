"use client";
import { useState, useRef, useEffect } from "react";

// Pharmacy-specific types - Kept all fields but organized better
interface DrugRequest {
  // Basic Information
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
  
  // Pricing
  costPrice: number;
  sellingPrice: number;
  wholesalePrice: number;
  insuranceCovered: boolean;
  nhifCode: string;
  
  // Inventory
  batchNumber: string;
  expiryDate: string;
  manufacturingDate: string;
  stockQuantity: number;
  reorderLevel: number;
  criticalLevel: number;
  locationInPharmacy: string;
  
  // Medical Information
  indications: string[];
  contraindications: string[];
  sideEffects: string[];
  precautions: string[];
  drugInteractions: string[];
  
  // Dosage Information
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
  
  // Storage
  storageConditions: string;
  shelfLife: number;
  shelfLifeUnit: string;
  
  // Regulatory
  prescriptionRequired: boolean;
  schedule: string;
  regulatoryStatus: string;
  ndaNumber: string;
  pcpbNumber: string;
  
  // Additional
  images?: string[];
  barcode: string;
  ndcCode: string;
  atcCode: string;
  isActive: boolean;
  lastUpdated: string;
}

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

interface Supplier {
  id: number;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  licenseNumber: string;
}

interface Manufacturer {
  id: number;
  name: string;
  country: string;
  licenseNumber: string;
}

const API_BASE_URL = 'http://localhost:8080/api/pharmacy';

const pharmacyApi = {
  getDrugs: async (page: number = 0, size: number = 10): Promise<{content: DrugResponse[], totalPages: number}> => {
    const response = await fetch(`${API_BASE_URL}/drugs?page=${page}&size=${size}`);
    if (!response.ok) throw new Error('Failed to fetch drugs');
    return response.json();
  },

  getDrug: async (id: number): Promise<DrugResponse> => {
    const response = await fetch(`${API_BASE_URL}/drugs/${id}`);
    if (!response.ok) throw new Error('Failed to fetch drug');
    return response.json();
  },

  createDrug: async (drug: DrugRequest): Promise<DrugResponse> => {
    const response = await fetch(`${API_BASE_URL}/drugs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(drug),
    });
    if (!response.ok) throw new Error('Failed to create drug');
    return response.json();
  },

  updateDrug: async (id: number, drug: DrugRequest): Promise<DrugResponse> => {
    const response = await fetch(`${API_BASE_URL}/drugs/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(drug),
    });
    if (!response.ok) throw new Error('Failed to update drug');
    return response.json();
  },

  deleteDrug: async (id: number): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/drugs/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete drug');
  },

  searchDrugs: async (keyword: string): Promise<{content: DrugResponse[]}> => {
    const response = await fetch(`${API_BASE_URL}/drugs/search?keyword=${encodeURIComponent(keyword)}`);
    if (!response.ok) throw new Error('Failed to search drugs');
    return response.json();
  },

  getNearExpiryDrugs: async (days: number = 90): Promise<DrugResponse[]> => {
    const response = await fetch(`${API_BASE_URL}/drugs/near-expiry?days=${days}`);
    if (!response.ok) throw new Error('Failed to get near-expiry drugs');
    return response.json();
  },

  getLowStockDrugs: async (): Promise<DrugResponse[]> => {
    const response = await fetch(`${API_BASE_URL}/drugs/low-stock`);
    if (!response.ok) throw new Error('Failed to get low stock drugs');
    return response.json();
  },

  getExpiredDrugs: async (): Promise<DrugResponse[]> => {
    const response = await fetch(`${API_BASE_URL}/drugs/expired`);
    if (!response.ok) throw new Error('Failed to get expired drugs');
    return response.json();
  },

  getSuppliers: async (): Promise<{content: Supplier[]}> => {
    const response = await fetch(`${API_BASE_URL}/suppliers`);
    if (!response.ok) throw new Error('Failed to fetch suppliers');
    return response.json();
  },

  getManufacturers: async (): Promise<Manufacturer[]> => {
    const response = await fetch(`${API_BASE_URL}/manufacturers`);
    if (!response.ok) throw new Error('Failed to fetch manufacturers');
    return response.json();
  },

  generateReport: async (reportType: string, startDate?: string, endDate?: string): Promise<Blob> => {
    let url = `${API_BASE_URL}/reports/${reportType}`;
    if (startDate && endDate) {
      url += `?startDate=${startDate}&endDate=${endDate}`;
    }
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to generate report');
    return response.blob();
  },
};

// Predefined options organized
const DRUG_CATEGORIES = [
  'Analgesics', 'Antibiotics', 'Antihypertensives', 'Antidiabetics', 'Antidepressants',
  'Antipsychotics', 'Anticoagulants', 'Bronchodilators', 'Corticosteroids', 'Diuretics',
  'Gastrointestinal', 'Hormones', 'Immunosuppressants', 'Ophthalmic', 'Vaccines',
  'Vitamins & Supplements', 'Dermatologicals', 'Antifungals', 'Antivirals', 'Antimalarials'
];

const DRUG_TYPES = ['Allopathic', 'Ayurvedic', 'Homeopathic', 'Biologic', 'Herbal'];
const DOSAGE_FORMS = [
  'Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'Cream', 'Drops',
  'Inhaler', 'Suppository', 'Patch', 'Powder', 'Suspension', 'Solution'
];
const STRENGTH_UNITS = ['mg', 'g', 'ml', 'µg', 'IU', '%', 'mcg'];
const PACKAGE_UNITS = ['tablets', 'capsules', 'bottles', 'tubes', 'vials', 'ampoules', 'sachets'];
const ADMINISTRATION_ROUTES = ['Oral', 'IV', 'IM', 'SC', 'Topical', 'Inhalation', 'Rectal', 'Vaginal'];
const SCHEDULES = ['POM', 'P', 'GSL', 'CD', 'CD Benz', 'CD Inv'];
const REGULATORY_STATUSES = ['Approved', 'Pending', 'Withdrawn', 'Restricted'];

// Validation helper
const validateRequiredFields = (formData: any, requiredFields: string[]): boolean => {
  for (const field of requiredFields) {
    if (!formData[field] || formData[field].toString().trim() === '') {
      return false;
    }
  }
  return true;
};

// Main Pharmacy Component
export default function PharmacyDrugManagement() {
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDispenseModalOpen, setIsDispenseModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedDrug, setSelectedDrug] = useState<DrugResponse | null>(null);
  const [drugs, setDrugs] = useState<DrugResponse[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('name');

  useEffect(() => {
    loadDrugs();
   handleSearch();
  }, [page, filter, sortBy]);

  const loadSuppliers = async () => {
    try {
      const suppliersData = await pharmacyApi.getSuppliers();
      setSuppliers(suppliersData.content);
    } catch (error) {
      console.error('Error loading suppliers:', error);
      window.showToast?.("Failed to load suppliers", "error");
    }
  };

  const loadManufacturers = async () => {
    try {
      const manufacturersData = await pharmacyApi.getManufacturers();
      setManufacturers(manufacturersData);
    } catch (error) {
      console.error('Error loading manufacturers:', error);
      window.showToast?.("Failed to load manufacturers", "error");
    }
  };

const loadDrugs = async () => {
  try {
    setLoading(true);
    let fetchedData: DrugResponse[] = []; // Initialize as empty array
    let pagesTotal = 1;
    
    if (filter === 'near-expiry') {
      const data = await pharmacyApi.getNearExpiryDrugs();
      fetchedData = Array.isArray(data) ? data : [];
    } else if (filter === 'low-stock') {
      const data = await pharmacyApi.getLowStockDrugs();
      fetchedData = Array.isArray(data) ? data : [];
    } else if (filter === 'expired') {
      const data = await pharmacyApi.getExpiredDrugs();
      fetchedData = Array.isArray(data) ? data : [];
    } else {
      const response = await pharmacyApi.getDrugs(page, size);
      fetchedData = Array.isArray(response?.content) ? response.content : [];
      pagesTotal = response?.totalPages || 1;
    }
    
    // Always ensure we have an array before sorting
    const sortedDrugs = Array.isArray(fetchedData) 
      ? [...fetchedData].sort((a, b) => {
          switch (sortBy) {
            case 'name':
              return a.drugName.localeCompare(b.drugName);
            case 'expiry':
              return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
            case 'quantity':
              return a.stockQuantity - b.stockQuantity;
            case 'category':
              return a.category.localeCompare(b.category);
            default:
              return 0;
          }
        })
      : []; // Fallback to empty array
    
    setDrugs(sortedDrugs);
    setTotalPages(pagesTotal);
    
  } catch (error) {
    console.error('Error loading drugs:', error);
    window.showToast?.("Failed to load drugs", "error");
    setDrugs([]); // Reset to empty array on error
    setTotalPages(1);
  } finally {
    setLoading(false);
  }
};

const handleSearch = async (searchValue?: string) => {
  const term = searchValue ?? searchTerm;
  
  if (term.trim() === '') {
    // If search is empty, load all drugs
    await loadDrugs();
    return;
  }

  try {
    setLoading(true);
    const searchResults = await pharmacyApi.searchDrugs(term);
    
    // Handle the API response structure - it returns { content: [], ... }
    let resultsArray: DrugResponse[] = [];
    
    if (searchResults && typeof searchResults === 'object') {
      if (Array.isArray(searchResults)) {
        // If it's already an array (direct response)
        resultsArray = searchResults;
      } else if (searchResults?.content && Array.isArray(searchResults.content)) {
        // If it's an object with content property (paginated response)
        resultsArray = searchResults.content;
      }
    }
    
    console.log('Search results:', { searchResults, resultsArray }); // Debug log
    
    // Apply sorting to search results
    const sortedResults = [...resultsArray].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.drugName.localeCompare(b.drugName);
        case 'expiry':
          return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
        case 'quantity':
          return a.stockQuantity - b.stockQuantity;
        case 'category':
          return a.category.localeCompare(b.category);
        default:
          return 0;
      }
    });
    
    setDrugs(sortedResults);
    setTotalPages(1); // Search results don't have pagination
    setPage(0); // Reset to first page
    
  } catch (error) {
    console.error('Error searching drugs:', error);
    window.showToast?.("Failed to search drugs", "error");
    setDrugs([]);
    setTotalPages(1);
  } finally {
    setLoading(false);
  }
};
  const handleEdit = async (id: number) => {
    try {
      setLoading(true);
      const drug = await pharmacyApi.getDrug(id);
      setSelectedDrug(drug);
      setIsEditModalOpen(true);
    } catch (error) {
      console.error('Error fetching drug:', error);
      window.showToast?.("Failed to fetch drug details", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (id: number) => {
    try {
      setLoading(true);
      const drug = await pharmacyApi.getDrug(id);
      setSelectedDrug(drug);
      setIsViewModalOpen(true);
    } catch (error) {
      console.error('Error fetching drug:', error);
      window.showToast?.("Failed to fetch drug details", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleRestock = async (id: number) => {
    try {
      setLoading(true);
      const drug = await pharmacyApi.getDrug(id);
      setSelectedDrug(drug);
      setIsRestockModalOpen(true);
    } catch (error) {
      console.error('Error fetching drug:', error);
      window.showToast?.("Failed to fetch drug details", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setLoading(true);
      const drug = await pharmacyApi.getDrug(id);
      setSelectedDrug(drug);
      setIsDeleteModalOpen(true);
    } catch (error) {
      console.error('Error fetching drug:', error);
      window.showToast?.("Failed to fetch drug details", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDispense = async (id: number) => {
    try {
      setLoading(true);
      const drug = await pharmacyApi.getDrug(id);
      setSelectedDrug(drug);
      setIsDispenseModalOpen(true);
    } catch (error) {
      console.error('Error fetching drug:', error);
      window.showToast?.("Failed to fetch drug details", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async (reportType: string) => {
    try {
      setLoading(true);
      const blob = await pharmacyApi.generateReport(reportType);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pharmacy-report-${reportType}-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      window.showToast?.(`Report generated successfully`, "success");
    } catch (error) {
      console.error('Error generating report:', error);
      window.showToast?.("Failed to generate report", "error");
    } finally {
      setLoading(false);
    }
  };

  const getExpiryStatusColor = (status: string) => {
    switch (status) {
      case 'EXPIRED': return 'bg-red-100 text-red-800';
      case 'NEAR_EXPIRY': return 'bg-yellow-100 text-yellow-800';
      case 'SAFE': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStockStatusColor = (status: string) => {
    switch (status) {
      case 'OUT_OF_STOCK': return 'bg-red-100 text-red-800';
      case 'LOW_STOCK': return 'bg-yellow-100 text-yellow-800';
      case 'IN_STOCK': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const daysUntilExpiry = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

return (
  <div className="min-h-screen bg-gray-50 p-4 md:p-6">
    {/* Header */}
    <div className="mb-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Drug Inventory Management</h1>
          <p className="text-sm text-gray-600 mt-1">Manage your pharmacy inventory efficiently</p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            className="px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            onClick={() => setIsModalOpen(true)}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add New Drug
          </button>
          <button 
            className="px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
            onClick={() => handleGenerateReport('inventory')}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Generate Report
          </button>
        </div>
      </div>
    </div>

    {/* Stats Cards - Improved Design */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-gradient-to-br from-white to-blue-50 rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Drugs</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {Array.isArray(drugs) ? drugs.length : 0}
            </p>
          </div>
          <div className="bg-blue-100 p-3 rounded-lg">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
        </div>
      </div>
      
      <div className="bg-gradient-to-br from-white to-yellow-50 rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Near Expiry</p>
            <p className="text-2xl font-bold text-yellow-600 mt-1">
              {Array.isArray(drugs) ? drugs.filter(d => d?.expiryStatus === 'NEAR_EXPIRY').length : 0}
            </p>
          </div>
          <div className="bg-yellow-100 p-3 rounded-lg">
            <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>
      
      <div className="bg-gradient-to-br from-white to-orange-50 rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Low Stock</p>
            <p className="text-2xl font-bold text-orange-600 mt-1">
              {Array.isArray(drugs) ? drugs.filter(d => d?.stockStatus === 'LOW_STOCK' || d?.stockStatus === 'OUT_OF_STOCK').length : 0}
            </p>
          </div>
          <div className="bg-orange-100 p-3 rounded-lg">
            <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
        </div>
      </div>
      
      <div className="bg-gradient-to-br from-white to-red-50 rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Expired</p>
            <p className="text-2xl font-bold text-red-600 mt-1">
              {Array.isArray(drugs) ? drugs.filter(d => d?.expiryStatus === 'EXPIRED').length : 0}
            </p>
          </div>
          <div className="bg-red-100 p-3 rounded-lg">
            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    {/* Main Content Card */}
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Search and Filter Bar */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex-1 max-w-2xl">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input 
                type="text" 
                placeholder="Search drugs by name, generic, NDC, or barcode..." 
                className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  // Trigger search immediately as user types
                  handleSearch(e.target.value);
                }}
              />
              {searchTerm && (
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    loadDrugs(); // Reset to show all drugs
                  }}
                  className="absolute inset-y-0 right-0 px-4 text-gray-500 hover:text-gray-700"
                >
                  Clear
                </button>
              )}
            </div>
            {searchTerm && (
              <p className="text-xs text-gray-500 mt-2">
                Showing results for: "{searchTerm}"
              </p>
            )}
          </div>
          
          <div className="flex flex-wrap gap-3">
            <div className="relative">
              <select 
                className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2.5 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All Drugs</option>
                <option value="near-expiry">Near Expiry (≤90 days)</option>
                <option value="low-stock">Low Stock</option>
                <option value="expired">Expired</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
            
            <div className="relative">
              <select 
                className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2.5 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="name">Sort by Name</option>
                <option value="expiry">Sort by Expiry</option>
                <option value="quantity">Sort by Quantity</option>
                <option value="category">Sort by Category</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Table Section */}
      {loading ? (
        <div className="flex justify-center items-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading drug inventory...</p>
          </div>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Drug Details
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category & Type
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Inventory
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pricing
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {Array.isArray(drugs) && drugs.length > 0 ? (
                  drugs.map(drug => (
                    <tr key={drug.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-5">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-12 w-12 bg-gradient-to-br from-blue-100 to-blue-50 rounded-xl flex items-center justify-center">
                            <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                            </svg>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-semibold text-gray-900">{drug.drugName || 'N/A'}</div>
                            <div className="text-sm text-gray-600">{drug.genericName || 'N/A'}</div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                                {drug.strength || 'N/A'} {drug.strengthUnit || ''}
                              </span>
                              <span className="text-xs text-gray-400">•</span>
                              <span className="text-xs text-gray-500">{drug.dosageForm || 'N/A'}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="text-sm text-gray-900 font-medium">{drug.category || 'N/A'}</div>
                        <div className="text-sm text-gray-600">{drug.drugType || 'N/A'}</div>
                        <div className="text-xs text-gray-500 mt-1">Schedule: {drug.schedule || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-900">Stock</span>
                            <span className="text-sm text-gray-900">{drug.stockQuantity || 0} {drug.packageUnit || ''}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Expiry</span>
                            <span className="text-sm text-gray-600">{drug.expiryDate ? formatDate(drug.expiryDate) : 'N/A'}</span>
                          </div>
                          <div className="text-xs text-gray-500">
                            {drug.expiryDate ? daysUntilExpiry(drug.expiryDate) : 'N/A'} days remaining
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Cost</span>
                            <span className="text-sm font-medium text-gray-900">KES {drug.costPrice ? drug.costPrice.toFixed(2) : '0.00'}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Selling</span>
                            <span className="text-sm font-medium text-green-600">KES {drug.sellingPrice ? drug.sellingPrice.toFixed(2) : '0.00'}</span>
                          </div>
                          <div className={`text-xs ${drug.insuranceCovered ? 'text-green-600' : 'text-gray-500'}`}>
                            {drug.insuranceCovered ? `✓ NHIF Covered (${drug.nhifCode || 'N/A'})` : 'Cash Only'}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="space-y-2">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getExpiryStatusColor(drug.expiryStatus || 'SAFE')}`}>
                            {drug.expiryStatus === 'NEAR_EXPIRY' && (
                              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                              </svg>
                            )}
                            {(drug.expiryStatus || 'SAFE').replace('_', ' ')}
                          </span>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStockStatusColor(drug.stockStatus || 'IN_STOCK')}`}>
                            {drug.stockStatus === 'LOW_STOCK' && (
                              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                              </svg>
                            )}
                            {(drug.stockStatus || 'IN_STOCK').replace('_', ' ')}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleView(drug.id)}
                            className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                          
                          <button
                            onClick={() => handleEdit(drug.id)}
                            className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          
                          <button
                            onClick={() => handleDispense(drug.id)}
                            className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                            title="Dispense"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                            </svg>
                          </button>
                          
                          <button
                            onClick={() => handleRestock(drug.id)}
                            className="p-2 text-gray-600 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                            title="Restock"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                          </button>
                          
                          <button
                            onClick={() => handleDelete(drug.id)}
                            className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <svg className="w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                        </svg>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">
                          {searchTerm ? 'No matching drugs found' : 'No drugs found'}
                        </h3>
                        <p className="text-gray-500 mb-4">
                          {searchTerm 
                            ? `Try a different search term or clear the search`
                            : 'Get started by adding your first drug to the inventory'
                          }
                        </p>
                        {searchTerm ? (
                          <button 
                            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                            onClick={() => {
                              setSearchTerm('');
                              loadDrugs();
                            }}
                          >
                            Clear Search
                          </button>
                        ) : (
                          <button 
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            onClick={() => setIsModalOpen(true)}
                          >
                            Add First Drug
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {Array.isArray(drugs) && drugs.length > 0 && (
            <div className="px-6 py-4 border-t border-gray-200">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="text-sm text-gray-700">
                  Showing <span className="font-medium">{(page * size) + 1}</span> to <span className="font-medium">{(page + 1) * size > drugs.length ? drugs.length : (page + 1) * size}</span> of{' '}
                  <span className="font-medium">{drugs.length}</span> drugs
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setPage(prev => Math.max(prev - 1, 0))}
                    disabled={page === 0}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Previous
                  </button>
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: Math.min(5, totalPages) }).map((_, idx) => {
                      const pageNum = Math.max(0, Math.min(totalPages - 1, page - 2 + idx));
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`w-10 h-10 flex items-center justify-center rounded-lg ${
                            page === pageNum
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-700 hover:bg-gray-100'
                          } transition-colors`}
                        >
                          {pageNum + 1}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => setPage(prev => prev + 1)}
                    disabled={page + 1 >= totalPages}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
                  >
                    Next
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>

    {/* Modals */}
    {isModalOpen && (
      <AddDrugModal
        onClose={() => setIsModalOpen(false)}
        onUpdate={loadDrugs}
        suppliers={suppliers}
        manufacturers={manufacturers}
      />
    )}
    
    {isViewModalOpen && selectedDrug && (
      <ViewDrugModal
        drug={selectedDrug}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedDrug(null);
        }}
      />
    )}
    
    {isEditModalOpen && selectedDrug && (
      <EditDrugModal
        drug={selectedDrug}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedDrug(null);
        }}
        onUpdate={loadDrugs}
        suppliers={suppliers}
        manufacturers={manufacturers}
      />
    )}
    
    {isRestockModalOpen && selectedDrug && (
      <RestockModal 
        drug={selectedDrug}
        onClose={() => {
          setIsRestockModalOpen(false);
          setSelectedDrug(null);
        }}
        onUpdate={loadDrugs}
      />
    )}
    
    {isDispenseModalOpen && selectedDrug && (
      <DispenseModal 
        drug={selectedDrug}
        onClose={() => {
          setIsDispenseModalOpen(false);
          setSelectedDrug(null);
        }}
        onUpdate={loadDrugs}
      />
    )}
    
    {isDeleteModalOpen && selectedDrug && (
      <DeleteDrugModal 
        drug={selectedDrug}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedDrug(null);
        }}
        onUpdate={loadDrugs}
      />
    )}
  </div>
);
}

// Add Drug Modal Component - Improved and organized
function AddDrugModal({ onClose, onUpdate, suppliers, manufacturers }: { 
  onClose: () => void; 
  onUpdate: () => void;
  suppliers: Supplier[];
  manufacturers: Manufacturer[];
}) {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showNewManufacturerInput, setShowNewManufacturerInput] = useState(false);
  
  // Form state organized by sections
  const [formData, setFormData] = useState({
    // Basic Information
    drugName: '',
    genericName: '',
    category: '',
    dosageForm: '',
    strength: '',
    manufacturer: '',
    brandName: '',
    drugType: 'Allopathic',
    strengthUnit: 'mg',
    packageSize: '',
    packageUnit: 'tablets',
    description: '',
    therapeuticClass: '',
    supplier: '',
    
    // Inventory & Pricing
    costPrice: '',
    sellingPrice: '',
    stockQuantity: '',
    batchNumber: '',
    expiryDate: '',
    wholesalePrice: '',
    insuranceCovered: false,
    nhifCode: '',
    manufacturingDate: '',
    reorderLevel: '10',
    criticalLevel: '5',
    locationInPharmacy: 'Shelf A1',
    
    // Medical Information
    indications: [] as string[],
    contraindications: [] as string[],
    sideEffects: [] as string[],
    precautions: [] as string[],
    drugInteractions: [] as string[],
    
    // Dosage Information
    adultDosage: '',
    pediatricDosage: '',
    geriatricDosage: '',
    renalDoseAdjustment: '',
    hepaticDoseAdjustment: '',
    administrationRoute: '',
    administrationInstructions: '',
    frequency: '',
    duration: '',
    maxDailyDose: '',
    
    // Storage & Regulatory
    storageConditions: 'Store below 25°C',
    shelfLife: '',
    shelfLifeUnit: 'months',
    prescriptionRequired: false,
    schedule: 'POM',
    regulatoryStatus: 'Approved',
    ndaNumber: '',
    pcpbNumber: '',
    
    // Additional
    barcode: '',
    ndcCode: '',
    atcCode: '',
    isActive: true,
  });

  const [tempIndication, setTempIndication] = useState('');
  const [tempContraindication, setTempContraindication] = useState('');
  const [tempSideEffect, setTempSideEffect] = useState('');
  const [tempPrecaution, setTempPrecaution] = useState('');
  const [tempInteraction, setTempInteraction] = useState('');

  const requiredFields = {
    basic: ['drugName', 'genericName', 'category', 'dosageForm', 'strength', 'manufacturer'],
    inventory: ['costPrice', 'sellingPrice', 'stockQuantity', 'batchNumber', 'expiryDate']
  };

  const validateForm = (tab: string): boolean => {
    const newErrors: Record<string, string> = {};
    const fieldsToValidate = requiredFields[tab as keyof typeof requiredFields] || [];

    fieldsToValidate.forEach(field => {
      if (!formData[field as keyof typeof formData] || formData[field as keyof typeof formData].toString().trim() === '') {
        newErrors[field] = `${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} is required`;
      }
    });

    // Additional validations
    if (tab === 'inventory') {
      if (parseFloat(formData.costPrice) <= 0) {
        newErrors.costPrice = 'Cost price must be greater than 0';
      }
      if (parseFloat(formData.sellingPrice) <= 0) {
        newErrors.sellingPrice = 'Selling price must be greater than 0';
      }
      if (parseInt(formData.stockQuantity) < 0) {
        newErrors.stockQuantity = 'Stock quantity cannot be negative';
      }
      if (formData.expiryDate && new Date(formData.expiryDate) <= new Date()) {
        newErrors.expiryDate = 'Expiry date must be in the future';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddToList = (field: string, value: string, setTemp: (value: string) => void) => {
    if (value.trim()) {
      setFormData(prev => ({
        ...prev,
        [field]: [...prev[field as keyof typeof prev] as string[], value.trim()]
      }));
      setTemp('');
    }
  };

  const handleRemoveFromList = (field: string, index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field as keyof typeof prev] as string[]).filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all required fields from all tabs
    if (!validateForm('basic') || !validateForm('inventory')) {
      window.showToast?.("Please fill in all required fields correctly", "error");
      return;
    }

    setLoading(true);

    try {
      const drugData: DrugRequest = {
        // Basic Information
        drugName: formData.drugName,
        brandName: formData.brandName || '',
        genericName: formData.genericName,
        category: formData.category,
        drugType: formData.drugType,
        dosageForm: formData.dosageForm,
        strength: formData.strength,
        strengthUnit: formData.strengthUnit,
        packageSize: parseInt(formData.packageSize) || 1,
        packageUnit: formData.packageUnit,
        description: formData.description || '',
        therapeuticClass: formData.therapeuticClass || '',
        manufacturer: formData.manufacturer,
        supplier: formData.supplier || '',
        
        // Inventory & Pricing
        costPrice: parseFloat(formData.costPrice) || 0,
        sellingPrice: parseFloat(formData.sellingPrice) || 0,
        wholesalePrice: parseFloat(formData.wholesalePrice) || 0,
        insuranceCovered: formData.insuranceCovered,
        nhifCode: formData.nhifCode || '',
        batchNumber: formData.batchNumber,
        expiryDate: formData.expiryDate,
        manufacturingDate: formData.manufacturingDate || '',
        stockQuantity: parseInt(formData.stockQuantity) || 0,
        reorderLevel: parseInt(formData.reorderLevel) || 10,
        criticalLevel: parseInt(formData.criticalLevel) || 5,
        locationInPharmacy: formData.locationInPharmacy || 'Shelf A1',
        
        // Medical Information
        indications: formData.indications || [],
        contraindications: formData.contraindications || [],
        sideEffects: formData.sideEffects || [],
        precautions: formData.precautions || [],
        drugInteractions: formData.drugInteractions || [],
        
        // Dosage Information
        adultDosage: formData.adultDosage || '',
        pediatricDosage: formData.pediatricDosage || '',
        geriatricDosage: formData.geriatricDosage || '',
        renalDoseAdjustment: formData.renalDoseAdjustment || '',
        hepaticDoseAdjustment: formData.hepaticDoseAdjustment || '',
        administrationRoute: formData.administrationRoute || '',
        administrationInstructions: formData.administrationInstructions || '',
        frequency: formData.frequency || '',
        duration: formData.duration || '',
        maxDailyDose: formData.maxDailyDose || '',
        
        // Storage & Regulatory
        storageConditions: formData.storageConditions || 'Store below 25°C',
        shelfLife: parseInt(formData.shelfLife) || 24,
        shelfLifeUnit: formData.shelfLifeUnit,
        prescriptionRequired: formData.prescriptionRequired,
        schedule: formData.schedule,
        regulatoryStatus: formData.regulatoryStatus,
        ndaNumber: formData.ndaNumber || '',
        pcpbNumber: formData.pcpbNumber || '',
        
        // Additional
        images: [],
        barcode: formData.barcode || '',
        ndcCode: formData.ndcCode || '',
        atcCode: formData.atcCode || '',
        isActive: formData.isActive,
        lastUpdated: new Date().toISOString()
      };

      await pharmacyApi.createDrug(drugData);
      window.showToast?.("Drug added successfully!", "success");
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error adding drug:', error);
      window.showToast?.("Failed to add drug. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const renderBasicTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Drug Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.drugName}
            onChange={(e) => {
              setFormData({ ...formData, drugName: e.target.value });
              if (errors.drugName) setErrors({...errors, drugName: ''});
            }}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.drugName ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
            placeholder="e.g., Paracetamol, Amoxicillin"
          />
          {errors.drugName && <p className="mt-1 text-sm text-red-600">{errors.drugName}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Generic Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.genericName}
            onChange={(e) => {
              setFormData({ ...formData, genericName: e.target.value });
              if (errors.genericName) setErrors({...errors, genericName: ''});
            }}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.genericName ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
            placeholder="e.g., Acetaminophen"
          />
          {errors.genericName && <p className="mt-1 text-sm text-red-600">{errors.genericName}</p>}
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.category}
            onChange={(e) => {
              setFormData({ ...formData, category: e.target.value });
              if (errors.category) setErrors({...errors, category: ''});
            }}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.category ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
          >
            <option value="">Select Category</option>
            {DRUG_CATEGORIES.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Dosage Form <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.dosageForm}
            onChange={(e) => {
              setFormData({ ...formData, dosageForm: e.target.value });
              if (errors.dosageForm) setErrors({...errors, dosageForm: ''});
            }}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.dosageForm ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
          >
            <option value="">Select Form</option>
            {DOSAGE_FORMS.map(form => (
              <option key={form} value={form}>{form}</option>
            ))}
          </select>
          {errors.dosageForm && <p className="mt-1 text-sm text-red-600">{errors.dosageForm}</p>}
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Strength <span className="text-red-500">*</span>
          </label>
          <div className="flex">
            <input
              type="text"
              value={formData.strength}
              onChange={(e) => {
                setFormData({ ...formData, strength: e.target.value });
                if (errors.strength) setErrors({...errors, strength: ''});
              }}
              className={`flex-1 px-3 py-2 border rounded-l-md focus:outline-none focus:ring-2 ${errors.strength ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
              required
              placeholder="e.g., 500"
            />
            <select
              value={formData.strengthUnit}
              onChange={(e) => setFormData({ ...formData, strengthUnit: e.target.value })}
              className="px-3 py-2 border border-l-0 border-gray-300 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {STRENGTH_UNITS.map(unit => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>
          {errors.strength && <p className="mt-1 text-sm text-red-600">{errors.strength}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Package Size
          </label>
          <div className="flex">
            <input
              type="number"
              value={formData.packageSize}
              onChange={(e) => setFormData({ ...formData, packageSize: e.target.value })}
              min="1"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 10"
            />
            <select
              value={formData.packageUnit}
              onChange={(e) => setFormData({ ...formData, packageUnit: e.target.value })}
              className="px-3 py-2 border border-l-0 border-gray-300 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {PACKAGE_UNITS.map(unit => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Drug Type
          </label>
          <select
            value={formData.drugType}
            onChange={(e) => setFormData({ ...formData, drugType: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {DRUG_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Manufacturer <span className="text-red-500">*</span>
          </label>
          <div className="space-y-2">
            {!showNewManufacturerInput ? (
              <div className="flex gap-2">
                <select
                  value={formData.manufacturer}
                  onChange={(e) => {
                    if (e.target.value === 'other') {
                      setShowNewManufacturerInput(true);
                      setFormData({ ...formData, manufacturer: '' });
                    } else {
                      setFormData({ ...formData, manufacturer: e.target.value });
                      if (errors.manufacturer) setErrors({...errors, manufacturer: ''});
                    }
                  }}
                  className={`flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.manufacturer ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                  required
                >
                  <option value="">Select Manufacturer</option>
                  {manufacturers.map(m => (
                    <option key={m.id} value={m.name}>{m.name}</option>
                  ))}
                  <option value="other">Add New Manufacturer</option>
                </select>
                <button
                  type="button"
                  onClick={() => setShowNewManufacturerInput(true)}
                  className="px-3 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                >
                  New
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.manufacturer}
                  onChange={(e) => {
                    setFormData({ ...formData, manufacturer: e.target.value });
                    if (errors.manufacturer) setErrors({...errors, manufacturer: ''});
                  }}
                  className={`flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.manufacturer ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                  placeholder="Enter new manufacturer name"
                  required
                />
                <button
                  type="button"
                  onClick={() => {
                    setShowNewManufacturerInput(false);
                    setFormData({ ...formData, manufacturer: '' });
                  }}
                  className="px-3 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                >
                  Select
                </button>
              </div>
            )}
          </div>
          {errors.manufacturer && <p className="mt-1 text-sm text-red-600">{errors.manufacturer}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Supplier
          </label>
          <select
            value={formData.supplier}
            onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Supplier (Optional)</option>
            {suppliers.map(s => (
              <option key={s.id} value={s.name}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Brand Name (Optional)
        </label>
        <input
          type="text"
          value={formData.brandName}
          onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., Panadol, Augmentin"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description (Optional)
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Brief description of the drug"
        />
      </div>
    </div>
  );

  const renderInventoryTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cost Price (KES) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            value={formData.costPrice}
            onChange={(e) => {
              setFormData({ ...formData, costPrice: e.target.value });
              if (errors.costPrice) setErrors({...errors, costPrice: ''});
            }}
            min="0"
            step="0.01"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.costPrice ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
          />
          {errors.costPrice && <p className="mt-1 text-sm text-red-600">{errors.costPrice}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Selling Price (KES) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            value={formData.sellingPrice}
            onChange={(e) => {
              setFormData({ ...formData, sellingPrice: e.target.value });
              if (errors.sellingPrice) setErrors({...errors, sellingPrice: ''});
            }}
            min="0"
            step="0.01"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.sellingPrice ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
          />
          {errors.sellingPrice && <p className="mt-1 text-sm text-red-600">{errors.sellingPrice}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Wholesale Price (KES)
          </label>
          <input
            type="number"
            value={formData.wholesalePrice}
            onChange={(e) => setFormData({ ...formData, wholesalePrice: e.target.value })}
            min="0"
            step="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Batch Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.batchNumber}
            onChange={(e) => {
              setFormData({ ...formData, batchNumber: e.target.value });
              if (errors.batchNumber) setErrors({...errors, batchNumber: ''});
            }}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.batchNumber ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
            placeholder="e.g., BATCH001"
          />
          {errors.batchNumber && <p className="mt-1 text-sm text-red-600">{errors.batchNumber}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Expiry Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={formData.expiryDate}
            onChange={(e) => {
              setFormData({ ...formData, expiryDate: e.target.value });
              if (errors.expiryDate) setErrors({...errors, expiryDate: ''});
            }}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.expiryDate ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
          />
          {errors.expiryDate && <p className="mt-1 text-sm text-red-600">{errors.expiryDate}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Initial Stock <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            value={formData.stockQuantity}
            onChange={(e) => {
              setFormData({ ...formData, stockQuantity: e.target.value });
              if (errors.stockQuantity) setErrors({...errors, stockQuantity: ''});
            }}
            min="0"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.stockQuantity ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
          />
          {errors.stockQuantity && <p className="mt-1 text-sm text-red-600">{errors.stockQuantity}</p>}
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Manufacturing Date
          </label>
          <input
            type="date"
            value={formData.manufacturingDate}
            onChange={(e) => setFormData({ ...formData, manufacturingDate: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Reorder Level
          </label>
          <input
            type="number"
            value={formData.reorderLevel}
            onChange={(e) => setFormData({ ...formData, reorderLevel: e.target.value })}
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Critical Level
          </label>
          <input
            type="number"
            value={formData.criticalLevel}
            onChange={(e) => setFormData({ ...formData, criticalLevel: e.target.value })}
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            NHIF Code
          </label>
          <input
            type="text"
            value={formData.nhifCode}
            onChange={(e) => setFormData({ ...formData, nhifCode: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., NHIF123"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location in Pharmacy
          </label>
          <input
            type="text"
            value={formData.locationInPharmacy}
            onChange={(e) => setFormData({ ...formData, locationInPharmacy: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Shelf A1, Rack B2"
          />
        </div>
      </div>
      
      <div className="flex items-center">
        <input
          type="checkbox"
          id="insuranceCovered"
          checked={formData.insuranceCovered}
          onChange={(e) => setFormData({ ...formData, insuranceCovered: e.target.checked })}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="insuranceCovered" className="ml-2 block text-sm text-gray-700">
          NHIF/Insurance Covered
        </label>
      </div>
    </div>
  );

  const renderMedicalTab = () => (
    <div className="space-y-4">
      <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200">
        <h3 className="font-medium text-yellow-800">Optional Information</h3>
        <p className="text-sm text-yellow-600 mt-1">
          These fields can be filled later. You can save now with just basic and inventory information.
        </p>
      </div>
      
      {renderListSection('Indications', 'indications', tempIndication, setTempIndication, 'e.g., Hypertension, Diabetes, Infection')}
      {renderListSection('Contraindications', 'contraindications', tempContraindication, setTempContraindication, 'e.g., Pregnancy, Renal failure, Allergy')}
      {renderListSection('Side Effects', 'sideEffects', tempSideEffect, setTempSideEffect, 'e.g., Nausea, Dizziness, Headache')}
      {renderListSection('Precautions', 'precautions', tempPrecaution, setTempPrecaution, 'e.g., Avoid alcohol, Take with food')}
      {renderListSection('Drug Interactions', 'drugInteractions', tempInteraction, setTempInteraction, 'e.g., Warfarin, Alcohol, MAOIs')}
    </div>
  );

  const renderListSection = (title: string, field: string, tempValue: string, setTempValue: (val: string) => void, placeholder: string) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {title}
      </label>
      <div className="flex mb-2">
        <input
          type="text"
          value={tempValue}
          onChange={(e) => setTempValue(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="button"
          onClick={() => handleAddToList(field, tempValue, setTempValue)}
          className="px-4 py-2 bg-blue-600 text-white rounded-r-md hover:bg-blue-700"
        >
          Add
        </button>
      </div>
      <div className="space-y-1">
        {Array.isArray(formData[field as keyof typeof formData]) && (formData[field as keyof typeof formData] as string[]).map((item: string, index: number) => (
          <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
            <span>{item}</span>
            <button
              type="button"
              onClick={() => handleRemoveFromList(field, index)}
              className="text-red-500 hover:text-red-700"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderDosageTab = () => (
    <div className="space-y-4">
      <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200">
        <h3 className="font-medium text-yellow-800">Optional Information</h3>
        <p className="text-sm text-yellow-600 mt-1">
          These fields can be filled later. You can save now with just basic and inventory information.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Adult Dosage
          </label>
          <textarea
            value={formData.adultDosage}
            onChange={(e) => setFormData({ ...formData, adultDosage: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 500mg every 8 hours for 7 days"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Pediatric Dosage
          </label>
          <textarea
            value={formData.pediatricDosage}
            onChange={(e) => setFormData({ ...formData, pediatricDosage: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 10mg/kg every 12 hours"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Geriatric Dosage
          </label>
          <textarea
            value={formData.geriatricDosage}
            onChange={(e) => setFormData({ ...formData, geriatricDosage: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Start with lower dose, adjust based on renal function"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Administration Route
          </label>
          <select
            value={formData.administrationRoute}
            onChange={(e) => setFormData({ ...formData, administrationRoute: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Route (Optional)</option>
            {ADMINISTRATION_ROUTES.map(route => (
              <option key={route} value={route}>{route}</option>
            ))}
          </select>
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Administration Instructions
        </label>
        <textarea
          value={formData.administrationInstructions}
          onChange={(e) => setFormData({ ...formData, administrationInstructions: e.target.value })}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., Take with a full glass of water, Avoid lying down for 30 minutes after dose"
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Frequency
          </label>
          <input
            type="text"
            value={formData.frequency}
            onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Twice daily, Every 6 hours"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Duration
          </label>
          <input
            type="text"
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 7 days, Until finished"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Max Daily Dose
          </label>
          <input
            type="text"
            value={formData.maxDailyDose}
            onChange={(e) => setFormData({ ...formData, maxDailyDose: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 4g/day, 40mg/day"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Renal Dose Adjustment
          </label>
          <textarea
            value={formData.renalDoseAdjustment}
            onChange={(e) => setFormData({ ...formData, renalDoseAdjustment: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Reduce dose by 50% if CrCl < 30 mL/min"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Hepatic Dose Adjustment
          </label>
          <textarea
            value={formData.hepaticDoseAdjustment}
            onChange={(e) => setFormData({ ...formData, hepaticDoseAdjustment: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Avoid in severe hepatic impairment"
          />
        </div>
      </div>
    </div>
  );

  const renderRegulatoryTab = () => (
    <div className="space-y-4">
      <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200">
        <h3 className="font-medium text-yellow-800">Optional Information</h3>
        <p className="text-sm text-yellow-600 mt-1">
          These fields can be filled later. You can save now with just basic and inventory information.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Storage Conditions
          </label>
          <input
            type="text"
            value={formData.storageConditions}
            onChange={(e) => setFormData({ ...formData, storageConditions: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Store below 25°C, Protect from light"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Shelf Life
          </label>
          <div className="flex">
            <input
              type="number"
              value={formData.shelfLife}
              onChange={(e) => setFormData({ ...formData, shelfLife: e.target.value })}
              min="1"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="24"
            />
            <select
              value={formData.shelfLifeUnit}
              onChange={(e) => setFormData({ ...formData, shelfLifeUnit: e.target.value })}
              className="px-3 py-2 border border-l-0 border-gray-300 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="months">Months</option>
              <option value="years">Years</option>
            </select>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Schedule
          </label>
          <select
            value={formData.schedule}
            onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {SCHEDULES.map(schedule => (
              <option key={schedule} value={schedule}>{schedule}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Regulatory Status
          </label>
          <select
            value={formData.regulatoryStatus}
            onChange={(e) => setFormData({ ...formData, regulatoryStatus: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {REGULATORY_STATUSES.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
        
        <div className="flex items-center pt-6">
          <input
            type="checkbox"
            id="prescriptionRequired"
            checked={formData.prescriptionRequired}
            onChange={(e) => setFormData({ ...formData, prescriptionRequired: e.target.checked })}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="prescriptionRequired" className="ml-2 block text-sm text-gray-700">
            Prescription Required
          </label>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            NDA Number
          </label>
          <input
            type="text"
            value={formData.ndaNumber}
            onChange={(e) => setFormData({ ...formData, ndaNumber: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., NDA021123"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            PCPB Number (Kenya)
          </label>
          <input
            type="text"
            value={formData.pcpbNumber}
            onChange={(e) => setFormData({ ...formData, pcpbNumber: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., PCPB12345"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Barcode
          </label>
          <input
            type="text"
            value={formData.barcode}
            onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 123456789012"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            NDC Code
          </label>
          <input
            type="text"
            value={formData.ndcCode}
            onChange={(e) => setFormData({ ...formData, ndcCode: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 12345-678-90"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            ATC Code
          </label>
          <input
            type="text"
            value={formData.atcCode}
            onChange={(e) => setFormData({ ...formData, atcCode: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., N02BE01"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Add New Drug</h2>
            <p className="text-sm text-gray-500">Fields marked with * are required</p>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            disabled={loading}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* Tabs */}
        <div className="border-b">
          <nav className="flex space-x-4 px-6 pt-2">
            {['basic', 'inventory', 'medical', 'dosage', 'regulatory'].map(tab => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveTab(tab);
                  if (tab === 'basic' || tab === 'inventory') {
                    validateForm(tab);
                  }
                }}
                className={`px-3 py-2 text-sm font-medium rounded-t-lg ${
                  activeTab === tab
                    ? 'bg-blue-100 text-blue-700 border-b-2 border-blue-500'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {(tab === 'basic' || tab === 'inventory') && ' *'}
              </button>
            ))}
          </nav>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          {activeTab === 'basic' && renderBasicTab()}
          {activeTab === 'inventory' && renderInventoryTab()}
          {activeTab === 'medical' && renderMedicalTab()}
          {activeTab === 'dosage' && renderDosageTab()}
          {activeTab === 'regulatory' && renderRegulatoryTab()}
          
          {/* Form Actions */}
          <div className="flex justify-between items-center pt-6 mt-6 border-t">
            <div className="flex space-x-2">
              {['basic', 'inventory', 'medical', 'dosage', 'regulatory'].map(tab => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1 text-sm rounded ${
                    activeTab === tab
                      ? tab === 'basic' || tab === 'inventory'
                        ? 'bg-blue-100 text-blue-700 font-medium'
                        : 'bg-yellow-100 text-yellow-700 font-medium'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  {tab === 'basic' || tab === 'inventory' ? ' *' : ''}
                </button>
              ))}
            </div>
            
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                disabled={loading}
              >
                Cancel
              </button>
              
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save All Information'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// View Drug Modal Component
function ViewDrugModal({ drug, onClose }: { 
  drug: DrugResponse; 
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">Drug Details: {drug.drugName}</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* Tabs */}
        <div className="border-b">
          <nav className="flex space-x-4 px-6 pt-2">
            {['overview', 'medical', 'dosage', 'inventory', 'regulatory'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-2 text-sm font-medium rounded-t-lg ${
                  activeTab === tab
                    ? 'bg-blue-100 text-blue-700 border-b-2 border-blue-500'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>
        
        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                  <dl className="space-y-3">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Drug Name</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.drugName}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Generic Name</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.genericName}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Brand Name</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.brandName || 'N/A'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Category</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.category}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Dosage Form</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.dosageForm}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Strength</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.strength} {drug.strengthUnit}</dd>
                    </div>
                  </dl>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Inventory & Pricing</h3>
                  <dl className="space-y-3">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Stock Quantity</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.stockQuantity} {drug.packageUnit}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Expiry Date</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {new Date(drug.expiryDate).toLocaleDateString()} 
                        <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                          drug.expiryStatus === 'EXPIRED' ? 'bg-red-100 text-red-800' :
                          drug.expiryStatus === 'NEAR_EXPIRY' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {drug.expiryStatus.replace('_', ' ')}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Batch Number</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.batchNumber}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Cost Price</dt>
                      <dd className="mt-1 text-sm text-gray-900">KES {drug.costPrice.toFixed(2)}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Selling Price</dt>
                      <dd className="mt-1 text-sm text-gray-900">KES {drug.sellingPrice.toFixed(2)}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">NHIF Coverage</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {drug.insuranceCovered ? `Yes (${drug.nhifCode})` : 'No'}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Description</h3>
                <p className="text-sm text-gray-700">{drug.description}</p>
              </div>
            </div>
          )}
          
          {activeTab === 'medical' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Indications</h3>
                <ul className="list-disc pl-5 space-y-1">
                  {drug.indications && drug.indications.length > 0 ? (
                    drug.indications.map((indication, index) => (
                      <li key={index} className="text-sm text-gray-700">{indication}</li>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No indications specified</p>
                  )}
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Contraindications</h3>
                <ul className="list-disc pl-5 space-y-1">
                  {drug.contraindications && drug.contraindications.length > 0 ? (
                    drug.contraindications.map((contra, index) => (
                      <li key={index} className="text-sm text-gray-700">{contra}</li>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No contraindications specified</p>
                  )}
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Side Effects</h3>
                <ul className="list-disc pl-5 space-y-1">
                  {drug.sideEffects && drug.sideEffects.length > 0 ? (
                    drug.sideEffects.map((effect, index) => (
                      <li key={index} className="text-sm text-gray-700">{effect}</li>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No side effects specified</p>
                  )}
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Precautions</h3>
                <ul className="list-disc pl-5 space-y-1">
                  {drug.precautions && drug.precautions.length > 0 ? (
                    drug.precautions.map((precaution, index) => (
                      <li key={index} className="text-sm text-gray-700">{precaution}</li>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No precautions specified</p>
                  )}
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Drug Interactions</h3>
                <ul className="list-disc pl-5 space-y-1">
                  {drug.drugInteractions && drug.drugInteractions.length > 0 ? (
                    drug.drugInteractions.map((interaction, index) => (
                      <li key={index} className="text-sm text-gray-700">{interaction}</li>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No drug interactions specified</p>
                  )}
                </ul>
              </div>
            </div>
          )}
          
          {activeTab === 'dosage' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Adult Dosage</h3>
                  <p className="text-sm text-gray-700">{drug.adultDosage || 'Not specified'}</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Pediatric Dosage</h3>
                  <p className="text-sm text-gray-700">{drug.pediatricDosage || 'Not specified'}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Geriatric Dosage</h3>
                  <p className="text-sm text-gray-700">{drug.geriatricDosage || 'Not specified'}</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Administration Route</h3>
                  <p className="text-sm text-gray-700">{drug.administrationRoute || 'Not specified'}</p>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Administration Instructions</h3>
                <p className="text-sm text-gray-700">{drug.administrationInstructions || 'Not specified'}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Frequency</h3>
                  <p className="text-sm text-gray-700">{drug.frequency || 'Not specified'}</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Duration</h3>
                  <p className="text-sm text-gray-700">{drug.duration || 'Not specified'}</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Max Daily Dose</h3>
                  <p className="text-sm text-gray-700">{drug.maxDailyDose || 'Not specified'}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Renal Dose Adjustment</h3>
                  <p className="text-sm text-gray-700">{drug.renalDoseAdjustment || 'Not specified'}</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Hepatic Dose Adjustment</h3>
                  <p className="text-sm text-gray-700">{drug.hepaticDoseAdjustment || 'Not specified'}</p>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'inventory' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Inventory Details</h3>
                  <dl className="space-y-3">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Current Stock</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {drug.stockQuantity} {drug.packageUnit}
                        <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                          drug.stockStatus === 'OUT_OF_STOCK' ? 'bg-red-100 text-red-800' :
                          drug.stockStatus === 'LOW_STOCK' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {drug.stockStatus.replace('_', ' ')}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Reorder Level</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.reorderLevel}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Critical Level</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.criticalLevel}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Location in Pharmacy</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.locationInPharmacy || 'Not specified'}</dd>
                    </div>
                  </dl>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Batch Information</h3>
                  <dl className="space-y-3">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Batch Number</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.batchNumber}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Manufacturing Date</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {drug.manufacturingDate ? new Date(drug.manufacturingDate).toLocaleDateString() : 'Not specified'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Expiry Date</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {new Date(drug.expiryDate).toLocaleDateString()}
                        <span className="ml-2 text-xs text-gray-500">
                          ({(new Date(drug.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)} days left)
                        </span>
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Storage Conditions</h3>
                <p className="text-sm text-gray-700">{drug.storageConditions || 'Not specified'}</p>
              </div>
            </div>
          )}
          
          {activeTab === 'regulatory' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Regulatory Information</h3>
                  <dl className="space-y-3">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Schedule</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.schedule}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Prescription Required</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.prescriptionRequired ? 'Yes' : 'No'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Regulatory Status</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.regulatoryStatus}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">NDA Number</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.ndaNumber || 'Not specified'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">PCPB Number</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.pcpbNumber || 'Not specified'}</dd>
                    </div>
                  </dl>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Identification Codes</h3>
                  <dl className="space-y-3">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Barcode</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.barcode || 'Not specified'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">NDC Code</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.ndcCode || 'Not specified'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">ATC Code</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.atcCode || 'Not specified'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">NHIF Code</dt>
                      <dd className="mt-1 text-sm text-gray-900">{drug.nhifCode || 'Not specified'}</dd>
                    </div>
                  </dl>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Manufacturer</h3>
                  <p className="text-sm text-gray-700">{drug.manufacturer}</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Supplier</h3>
                  <p className="text-sm text-gray-700">{drug.supplier}</p>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="flex justify-end p-6 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// Edit Drug Modal Component (Simplified version)
// Edit Drug Modal Component
function EditDrugModal({ drug, onClose, onUpdate, suppliers, manufacturers }: { 
  drug: DrugResponse; 
  onClose: () => void; 
  onUpdate: () => void;
  suppliers: Supplier[];
  manufacturers: Manufacturer[];
}) {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showNewManufacturerInput, setShowNewManufacturerInput] = useState(false);
  
  // Initialize form data with existing drug values
  const [formData, setFormData] = useState({
    // Basic Information
    drugName: drug.drugName || '',
    genericName: drug.genericName || '',
    category: drug.category || '',
    dosageForm: drug.dosageForm || '',
    strength: drug.strength || '',
    manufacturer: drug.manufacturer || '',
    brandName: drug.brandName || '',
    drugType: drug.drugType || 'Allopathic',
    strengthUnit: drug.strengthUnit || 'mg',
    packageSize: drug.packageSize?.toString() || '',
    packageUnit: drug.packageUnit || 'tablets',
    description: drug.description || '',
    therapeuticClass: drug.therapeuticClass || '',
    supplier: drug.supplier || '',
    
    // Inventory & Pricing
    costPrice: drug.costPrice?.toString() || '',
    sellingPrice: drug.sellingPrice?.toString() || '',
    stockQuantity: drug.stockQuantity?.toString() || '',
    batchNumber: drug.batchNumber || '',
    expiryDate: drug.expiryDate ? new Date(drug.expiryDate).toISOString().split('T')[0] : '',
    wholesalePrice: drug.wholesalePrice?.toString() || '',
    insuranceCovered: drug.insuranceCovered || false,
    nhifCode: drug.nhifCode || '',
    manufacturingDate: drug.manufacturingDate ? new Date(drug.manufacturingDate).toISOString().split('T')[0] : '',
    reorderLevel: drug.reorderLevel?.toString() || '10',
    criticalLevel: drug.criticalLevel?.toString() || '5',
    locationInPharmacy: drug.locationInPharmacy || 'Shelf A1',
    
    // Medical Information
    indications: drug.indications || [] as string[],
    contraindications: drug.contraindications || [] as string[],
    sideEffects: drug.sideEffects || [] as string[],
    precautions: drug.precautions || [] as string[],
    drugInteractions: drug.drugInteractions || [] as string[],
    
    // Dosage Information
    adultDosage: drug.adultDosage || '',
    pediatricDosage: drug.pediatricDosage || '',
    geriatricDosage: drug.geriatricDosage || '',
    renalDoseAdjustment: drug.renalDoseAdjustment || '',
    hepaticDoseAdjustment: drug.hepaticDoseAdjustment || '',
    administrationRoute: drug.administrationRoute || '',
    administrationInstructions: drug.administrationInstructions || '',
    frequency: drug.frequency || '',
    duration: drug.duration || '',
    maxDailyDose: drug.maxDailyDose || '',
    
    // Storage & Regulatory
    storageConditions: drug.storageConditions || 'Store below 25°C',
    shelfLife: drug.shelfLife?.toString() || '',
    shelfLifeUnit: drug.shelfLifeUnit || 'months',
    prescriptionRequired: typeof drug.prescriptionRequired === "boolean" ? drug.prescriptionRequired : false,
    schedule: drug.schedule || 'POM',
    regulatoryStatus: drug.regulatoryStatus || 'Approved',
    ndaNumber: drug.ndaNumber || '',
    pcpbNumber: drug.pcpbNumber || '',
    
    // Additional
    barcode: drug.barcode || '',
    ndcCode: drug.ndcCode || '',
    atcCode: drug.atcCode || '',
    isActive: drug.isActive || true,
  });

  const [tempIndication, setTempIndication] = useState('');
  const [tempContraindication, setTempContraindication] = useState('');
  const [tempSideEffect, setTempSideEffect] = useState('');
  const [tempPrecaution, setTempPrecaution] = useState('');
  const [tempInteraction, setTempInteraction] = useState('');

  const requiredFields = {
    basic: ['drugName', 'genericName', 'category', 'dosageForm', 'strength', 'manufacturer'],
    inventory: ['costPrice', 'sellingPrice', 'stockQuantity', 'batchNumber', 'expiryDate']
  };

  const validateForm = (tab: string): boolean => {
    const newErrors: Record<string, string> = {};
    const fieldsToValidate = requiredFields[tab as keyof typeof requiredFields] || [];

    fieldsToValidate.forEach(field => {
      if (!formData[field as keyof typeof formData] || formData[field as keyof typeof formData].toString().trim() === '') {
        newErrors[field] = `${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} is required`;
      }
    });

    // Additional validations
    if (tab === 'inventory') {
      if (parseFloat(formData.costPrice) <= 0) {
        newErrors.costPrice = 'Cost price must be greater than 0';
      }
      if (parseFloat(formData.sellingPrice) <= 0) {
        newErrors.sellingPrice = 'Selling price must be greater than 0';
      }
      if (parseInt(formData.stockQuantity) < 0) {
        newErrors.stockQuantity = 'Stock quantity cannot be negative';
      }
      if (formData.expiryDate && new Date(formData.expiryDate) <= new Date()) {
        newErrors.expiryDate = 'Expiry date must be in the future';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddToList = (field: string, value: string, setTemp: (value: string) => void) => {
    if (value.trim()) {
      setFormData(prev => ({
        ...prev,
        [field]: [...prev[field as keyof typeof prev] as string[], value.trim()]
      }));
      setTemp('');
    }
  };

  const handleRemoveFromList = (field: string, index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field as keyof typeof prev] as string[]).filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all required fields from all tabs
    if (!validateForm('basic') || !validateForm('inventory')) {
      window.showToast?.("Please fill in all required fields correctly", "error");
      return;
    }

    setLoading(true);

    try {
      const drugData: DrugRequest = {
        // Basic Information
        drugName: formData.drugName,
        brandName: formData.brandName || '',
        genericName: formData.genericName,
        category: formData.category,
        drugType: formData.drugType,
        dosageForm: formData.dosageForm,
        strength: formData.strength,
        strengthUnit: formData.strengthUnit,
        packageSize: parseInt(formData.packageSize) || 1,
        packageUnit: formData.packageUnit,
        description: formData.description || '',
        therapeuticClass: formData.therapeuticClass || '',
        manufacturer: formData.manufacturer,
        supplier: formData.supplier || '',
        
        // Inventory & Pricing
        costPrice: parseFloat(formData.costPrice) || 0,
        sellingPrice: parseFloat(formData.sellingPrice) || 0,
        wholesalePrice: parseFloat(formData.wholesalePrice) || 0,
        insuranceCovered: formData.insuranceCovered,
        nhifCode: formData.nhifCode || '',
        batchNumber: formData.batchNumber,
        expiryDate: formData.expiryDate,
        manufacturingDate: formData.manufacturingDate || '',
        stockQuantity: parseInt(formData.stockQuantity) || 0,
        reorderLevel: parseInt(formData.reorderLevel) || 10,
        criticalLevel: parseInt(formData.criticalLevel) || 5,
        locationInPharmacy: formData.locationInPharmacy || 'Shelf A1',
        
        // Medical Information
        indications: formData.indications || [],
        contraindications: formData.contraindications || [],
        sideEffects: formData.sideEffects || [],
        precautions: formData.precautions || [],
        drugInteractions: formData.drugInteractions || [],
        
        // Dosage Information
        adultDosage: formData.adultDosage || '',
        pediatricDosage: formData.pediatricDosage || '',
        geriatricDosage: formData.geriatricDosage || '',
        renalDoseAdjustment: formData.renalDoseAdjustment || '',
        hepaticDoseAdjustment: formData.hepaticDoseAdjustment || '',
        administrationRoute: formData.administrationRoute || '',
        administrationInstructions: formData.administrationInstructions || '',
        frequency: formData.frequency || '',
        duration: formData.duration || '',
        maxDailyDose: formData.maxDailyDose || '',
        
        // Storage & Regulatory
        storageConditions: formData.storageConditions || 'Store below 25°C',
        shelfLife: parseInt(formData.shelfLife) || 24,
        shelfLifeUnit: formData.shelfLifeUnit,
        prescriptionRequired: formData.prescriptionRequired,
        schedule: formData.schedule,
        regulatoryStatus: formData.regulatoryStatus,
        ndaNumber: formData.ndaNumber || '',
        pcpbNumber: formData.pcpbNumber || '',
        
        // Additional
        images: [],
        barcode: formData.barcode || '',
        ndcCode: formData.ndcCode || '',
        atcCode: formData.atcCode || '',
        isActive: formData.isActive,
        lastUpdated: new Date().toISOString()
      };

      await pharmacyApi.updateDrug(drug.id, drugData);
      window.showToast?.("Drug updated successfully!", "success");
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error updating drug:', error);
      window.showToast?.("Failed to update drug. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const renderBasicTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Drug Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.drugName}
            onChange={(e) => {
              setFormData({ ...formData, drugName: e.target.value });
              if (errors.drugName) setErrors({...errors, drugName: ''});
            }}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.drugName ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
            placeholder="e.g., Paracetamol, Amoxicillin"
          />
          {errors.drugName && <p className="mt-1 text-sm text-red-600">{errors.drugName}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Generic Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.genericName}
            onChange={(e) => {
              setFormData({ ...formData, genericName: e.target.value });
              if (errors.genericName) setErrors({...errors, genericName: ''});
            }}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.genericName ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
            placeholder="e.g., Acetaminophen"
          />
          {errors.genericName && <p className="mt-1 text-sm text-red-600">{errors.genericName}</p>}
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.category}
            onChange={(e) => {
              setFormData({ ...formData, category: e.target.value });
              if (errors.category) setErrors({...errors, category: ''});
            }}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.category ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
          >
            <option value="">Select Category</option>
            {DRUG_CATEGORIES.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Dosage Form <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.dosageForm}
            onChange={(e) => {
              setFormData({ ...formData, dosageForm: e.target.value });
              if (errors.dosageForm) setErrors({...errors, dosageForm: ''});
            }}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.dosageForm ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
          >
            <option value="">Select Form</option>
            {DOSAGE_FORMS.map(form => (
              <option key={form} value={form}>{form}</option>
            ))}
          </select>
          {errors.dosageForm && <p className="mt-1 text-sm text-red-600">{errors.dosageForm}</p>}
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Strength <span className="text-red-500">*</span>
          </label>
          <div className="flex">
            <input
              type="text"
              value={formData.strength}
              onChange={(e) => {
                setFormData({ ...formData, strength: e.target.value });
                if (errors.strength) setErrors({...errors, strength: ''});
              }}
              className={`flex-1 px-3 py-2 border rounded-l-md focus:outline-none focus:ring-2 ${errors.strength ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
              required
              placeholder="e.g., 500"
            />
            <select
              value={formData.strengthUnit}
              onChange={(e) => setFormData({ ...formData, strengthUnit: e.target.value })}
              className="px-3 py-2 border border-l-0 border-gray-300 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {STRENGTH_UNITS.map(unit => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>
          {errors.strength && <p className="mt-1 text-sm text-red-600">{errors.strength}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Package Size
          </label>
          <div className="flex">
            <input
              type="number"
              value={formData.packageSize}
              onChange={(e) => setFormData({ ...formData, packageSize: e.target.value })}
              min="1"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 10"
            />
            <select
              value={formData.packageUnit}
              onChange={(e) => setFormData({ ...formData, packageUnit: e.target.value })}
              className="px-3 py-2 border border-l-0 border-gray-300 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {PACKAGE_UNITS.map(unit => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Drug Type
          </label>
          <select
            value={formData.drugType}
            onChange={(e) => setFormData({ ...formData, drugType: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {DRUG_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Manufacturer <span className="text-red-500">*</span>
          </label>
          <div className="space-y-2">
            {!showNewManufacturerInput ? (
              <div className="flex gap-2">
                <select
                  value={formData.manufacturer}
                  onChange={(e) => {
                    if (e.target.value === 'other') {
                      setShowNewManufacturerInput(true);
                      setFormData({ ...formData, manufacturer: '' });
                    } else {
                      setFormData({ ...formData, manufacturer: e.target.value });
                      if (errors.manufacturer) setErrors({...errors, manufacturer: ''});
                    }
                  }}
                  className={`flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.manufacturer ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                  required
                >
                  <option value="">Select Manufacturer</option>
                  {manufacturers.map(m => (
                    <option key={m.id} value={m.name}>{m.name}</option>
                  ))}
                  <option value="other">Add New Manufacturer</option>
                </select>
                <button
                  type="button"
                  onClick={() => setShowNewManufacturerInput(true)}
                  className="px-3 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                >
                  New
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.manufacturer}
                  onChange={(e) => {
                    setFormData({ ...formData, manufacturer: e.target.value });
                    if (errors.manufacturer) setErrors({...errors, manufacturer: ''});
                  }}
                  className={`flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.manufacturer ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                  placeholder="Enter new manufacturer name"
                  required
                />
                <button
                  type="button"
                  onClick={() => {
                    setShowNewManufacturerInput(false);
                    if (manufacturers.length > 0) {
                      setFormData({ ...formData, manufacturer: manufacturers[0].name });
                    }
                  }}
                  className="px-3 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                >
                  Select
                </button>
              </div>
            )}
          </div>
          {errors.manufacturer && <p className="mt-1 text-sm text-red-600">{errors.manufacturer}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Supplier
          </label>
          <select
            value={formData.supplier}
            onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Supplier (Optional)</option>
            {suppliers.map(s => (
              <option key={s.id} value={s.name}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Brand Name (Optional)
        </label>
        <input
          type="text"
          value={formData.brandName}
          onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., Panadol, Augmentin"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description (Optional)
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Brief description of the drug"
        />
      </div>
    </div>
  );

  const renderInventoryTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cost Price (KES) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            value={formData.costPrice}
            onChange={(e) => {
              setFormData({ ...formData, costPrice: e.target.value });
              if (errors.costPrice) setErrors({...errors, costPrice: ''});
            }}
            min="0"
            step="0.01"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.costPrice ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
          />
          {errors.costPrice && <p className="mt-1 text-sm text-red-600">{errors.costPrice}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Selling Price (KES) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            value={formData.sellingPrice}
            onChange={(e) => {
              setFormData({ ...formData, sellingPrice: e.target.value });
              if (errors.sellingPrice) setErrors({...errors, sellingPrice: ''});
            }}
            min="0"
            step="0.01"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.sellingPrice ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
          />
          {errors.sellingPrice && <p className="mt-1 text-sm text-red-600">{errors.sellingPrice}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Wholesale Price (KES)
          </label>
          <input
            type="number"
            value={formData.wholesalePrice}
            onChange={(e) => setFormData({ ...formData, wholesalePrice: e.target.value })}
            min="0"
            step="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Batch Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.batchNumber}
            onChange={(e) => {
              setFormData({ ...formData, batchNumber: e.target.value });
              if (errors.batchNumber) setErrors({...errors, batchNumber: ''});
            }}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.batchNumber ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
            placeholder="e.g., BATCH001"
          />
          {errors.batchNumber && <p className="mt-1 text-sm text-red-600">{errors.batchNumber}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Expiry Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={formData.expiryDate}
            onChange={(e) => {
              setFormData({ ...formData, expiryDate: e.target.value });
              if (errors.expiryDate) setErrors({...errors, expiryDate: ''});
            }}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.expiryDate ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
          />
          {errors.expiryDate && <p className="mt-1 text-sm text-red-600">{errors.expiryDate}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Current Stock <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            value={formData.stockQuantity}
            onChange={(e) => {
              setFormData({ ...formData, stockQuantity: e.target.value });
              if (errors.stockQuantity) setErrors({...errors, stockQuantity: ''});
            }}
            min="0"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${errors.stockQuantity ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
            required
          />
          {errors.stockQuantity && <p className="mt-1 text-sm text-red-600">{errors.stockQuantity}</p>}
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Manufacturing Date
          </label>
          <input
            type="date"
            value={formData.manufacturingDate}
            onChange={(e) => setFormData({ ...formData, manufacturingDate: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Reorder Level
          </label>
          <input
            type="number"
            value={formData.reorderLevel}
            onChange={(e) => setFormData({ ...formData, reorderLevel: e.target.value })}
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Critical Level
          </label>
          <input
            type="number"
            value={formData.criticalLevel}
            onChange={(e) => setFormData({ ...formData, criticalLevel: e.target.value })}
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            NHIF Code
          </label>
          <input
            type="text"
            value={formData.nhifCode}
            onChange={(e) => setFormData({ ...formData, nhifCode: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., NHIF123"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location in Pharmacy
          </label>
          <input
            type="text"
            value={formData.locationInPharmacy}
            onChange={(e) => setFormData({ ...formData, locationInPharmacy: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Shelf A1, Rack B2"
          />
        </div>
      </div>
      
      <div className="flex items-center">
        <input
          type="checkbox"
          id="insuranceCovered"
          checked={formData.insuranceCovered}
          onChange={(e) => setFormData({ ...formData, insuranceCovered: e.target.checked })}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="insuranceCovered" className="ml-2 block text-sm text-gray-700">
          NHIF/Insurance Covered
        </label>
      </div>
    </div>
  );

  const renderMedicalTab = () => (
    <div className="space-y-4">
      <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200">
        <h3 className="font-medium text-yellow-800">Optional Information</h3>
        <p className="text-sm text-yellow-600 mt-1">
          These fields can be filled later.
        </p>
      </div>
      
      {renderListSection('Indications', 'indications', tempIndication, setTempIndication, 'e.g., Hypertension, Diabetes, Infection')}
      {renderListSection('Contraindications', 'contraindications', tempContraindication, setTempContraindication, 'e.g., Pregnancy, Renal failure, Allergy')}
      {renderListSection('Side Effects', 'sideEffects', tempSideEffect, setTempSideEffect, 'e.g., Nausea, Dizziness, Headache')}
      {renderListSection('Precautions', 'precautions', tempPrecaution, setTempPrecaution, 'e.g., Avoid alcohol, Take with food')}
      {renderListSection('Drug Interactions', 'drugInteractions', tempInteraction, setTempInteraction, 'e.g., Warfarin, Alcohol, MAOIs')}
    </div>
  );

  const renderListSection = (title: string, field: string, tempValue: string, setTempValue: (val: string) => void, placeholder: string) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {title}
      </label>
      <div className="flex mb-2">
        <input
          type="text"
          value={tempValue}
          onChange={(e) => setTempValue(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="button"
          onClick={() => handleAddToList(field, tempValue, setTempValue)}
          className="px-4 py-2 bg-blue-600 text-white rounded-r-md hover:bg-blue-700"
        >
          Add
        </button>
      </div>
      <div className="space-y-1">
        {(formData[field as keyof typeof formData] as string[]).map((item: string, index: number) => (
          <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
            <span>{item}</span>
            <button
              type="button"
              onClick={() => handleRemoveFromList(field, index)}
              className="text-red-500 hover:text-red-700"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderDosageTab = () => (
    <div className="space-y-4">
      <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200">
        <h3 className="font-medium text-yellow-800">Optional Information</h3>
        <p className="text-sm text-yellow-600 mt-1">
          These fields can be filled later.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Adult Dosage
          </label>
          <textarea
            value={formData.adultDosage}
            onChange={(e) => setFormData({ ...formData, adultDosage: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 500mg every 8 hours for 7 days"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Pediatric Dosage
          </label>
          <textarea
            value={formData.pediatricDosage}
            onChange={(e) => setFormData({ ...formData, pediatricDosage: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 10mg/kg every 12 hours"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Geriatric Dosage
          </label>
          <textarea
            value={formData.geriatricDosage}
            onChange={(e) => setFormData({ ...formData, geriatricDosage: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Start with lower dose, adjust based on renal function"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Administration Route
          </label>
          <select
            value={formData.administrationRoute}
            onChange={(e) => setFormData({ ...formData, administrationRoute: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Route (Optional)</option>
            {ADMINISTRATION_ROUTES.map(route => (
              <option key={route} value={route}>{route}</option>
            ))}
          </select>
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Administration Instructions
        </label>
        <textarea
          value={formData.administrationInstructions}
          onChange={(e) => setFormData({ ...formData, administrationInstructions: e.target.value })}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., Take with a full glass of water, Avoid lying down for 30 minutes after dose"
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Frequency
          </label>
          <input
            type="text"
            value={formData.frequency}
            onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Twice daily, Every 6 hours"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Duration
          </label>
          <input
            type="text"
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 7 days, Until finished"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Max Daily Dose
          </label>
          <input
            type="text"
            value={formData.maxDailyDose}
            onChange={(e) => setFormData({ ...formData, maxDailyDose: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 4g/day, 40mg/day"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Renal Dose Adjustment
          </label>
          <textarea
            value={formData.renalDoseAdjustment}
            onChange={(e) => setFormData({ ...formData, renalDoseAdjustment: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Reduce dose by 50% if CrCl < 30 mL/min"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Hepatic Dose Adjustment
          </label>
          <textarea
            value={formData.hepaticDoseAdjustment}
            onChange={(e) => setFormData({ ...formData, hepaticDoseAdjustment: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Avoid in severe hepatic impairment"
          />
        </div>
      </div>
    </div>
  );

  const renderRegulatoryTab = () => (
    <div className="space-y-4">
      <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200">
        <h3 className="font-medium text-yellow-800">Optional Information</h3>
        <p className="text-sm text-yellow-600 mt-1">
          These fields can be filled later.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Storage Conditions
          </label>
          <input
            type="text"
            value={formData.storageConditions}
            onChange={(e) => setFormData({ ...formData, storageConditions: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Store below 25°C, Protect from light"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Shelf Life
          </label>
          <div className="flex">
            <input
              type="number"
              value={formData.shelfLife}
              onChange={(e) => setFormData({ ...formData, shelfLife: e.target.value })}
              min="1"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="24"
            />
            <select
              value={formData.shelfLifeUnit}
              onChange={(e) => setFormData({ ...formData, shelfLifeUnit: e.target.value })}
              className="px-3 py-2 border border-l-0 border-gray-300 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="months">Months</option>
              <option value="years">Years</option>
            </select>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Schedule
          </label>
          <select
            value={formData.schedule}
            onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {SCHEDULES.map(schedule => (
              <option key={schedule} value={schedule}>{schedule}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Regulatory Status
          </label>
          <select
            value={formData.regulatoryStatus}
            onChange={(e) => setFormData({ ...formData, regulatoryStatus: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {REGULATORY_STATUSES.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
        
        <div className="flex items-center pt-6">
          <input
            type="checkbox"
            id="prescriptionRequired"
            checked={formData.prescriptionRequired}
            onChange={(e) => setFormData({ ...formData, prescriptionRequired: e.target.checked })}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="prescriptionRequired" className="ml-2 block text-sm text-gray-700">
            Prescription Required
          </label>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            NDA Number
          </label>
          <input
            type="text"
            value={formData.ndaNumber}
            onChange={(e) => setFormData({ ...formData, ndaNumber: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., NDA021123"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            PCPB Number (Kenya)
          </label>
          <input
            type="text"
            value={formData.pcpbNumber}
            onChange={(e) => setFormData({ ...formData, pcpbNumber: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., PCPB12345"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Barcode
          </label>
          <input
            type="text"
            value={formData.barcode}
            onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 123456789012"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            NDC Code
          </label>
          <input
            type="text"
            value={formData.ndcCode}
            onChange={(e) => setFormData({ ...formData, ndcCode: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 12345-678-90"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            ATC Code
          </label>
          <input
            type="text"
            value={formData.atcCode}
            onChange={(e) => setFormData({ ...formData, atcCode: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., N02BE01"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Edit Drug: {drug.drugName}</h2>
            <p className="text-sm text-gray-500">Fields marked with * are required</p>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            disabled={loading}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* Tabs */}
        <div className="border-b">
          <nav className="flex space-x-4 px-6 pt-2">
            {['basic', 'inventory', 'medical', 'dosage', 'regulatory'].map(tab => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveTab(tab);
                  if (tab === 'basic' || tab === 'inventory') {
                    validateForm(tab);
                  }
                }}
                className={`px-3 py-2 text-sm font-medium rounded-t-lg ${
                  activeTab === tab
                    ? 'bg-blue-100 text-blue-700 border-b-2 border-blue-500'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {(tab === 'basic' || tab === 'inventory') && ' *'}
              </button>
            ))}
          </nav>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          {activeTab === 'basic' && renderBasicTab()}
          {activeTab === 'inventory' && renderInventoryTab()}
          {activeTab === 'medical' && renderMedicalTab()}
          {activeTab === 'dosage' && renderDosageTab()}
          {activeTab === 'regulatory' && renderRegulatoryTab()}
          
          {/* Form Actions */}
          <div className="flex justify-between items-center pt-6 mt-6 border-t">
            <div className="flex space-x-2">
              {['basic', 'inventory', 'medical', 'dosage', 'regulatory'].map(tab => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1 text-sm rounded ${
                    activeTab === tab
                      ? tab === 'basic' || tab === 'inventory'
                        ? 'bg-blue-100 text-blue-700 font-medium'
                        : 'bg-yellow-100 text-yellow-700 font-medium'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  {tab === 'basic' || tab === 'inventory' ? ' *' : ''}
                </button>
              ))}
            </div>
            
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                disabled={loading}
              >
                Cancel
              </button>
              
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Update Drug'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// Restock Modal Component
function RestockModal({ drug, onClose, onUpdate }: { 
  drug: DrugResponse; 
  onClose: () => void; 
  onUpdate: () => void;
}) {
  const [quantity, setQuantity] = useState(0);
  const [loading, setLoading] = useState(false);
  const [batchNumber, setBatchNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [costPrice, setCostPrice] = useState(drug.costPrice.toString());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (quantity <= 0) {
      window.showToast?.("Please enter a valid quantity", "error");
      return;
    }
    
    setLoading(true);
    
    try {
      const updatedDrug = {
        ...drug,
        stockQuantity: drug.stockQuantity + quantity,
        batchNumber: batchNumber || drug.batchNumber,
        expiryDate: expiryDate || drug.expiryDate,
        costPrice: parseFloat(costPrice) || drug.costPrice
      };
      
      await pharmacyApi.updateDrug(drug.id, updatedDrug as any);
      window.showToast?.("Drug restocked successfully!", "success");
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error restocking drug:', error);
      window.showToast?.("Failed to restock drug. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">Restock Drug</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            disabled={loading}
          >
            ✕
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-blue-50 p-4 rounded-md">
            <h3 className="font-medium text-blue-800">{drug.drugName}</h3>
            <p className="text-sm text-blue-600">Current Stock: {drug.stockQuantity} {drug.packageUnit}</p>
            <p className="text-sm text-blue-600">Strength: {drug.strength} {drug.strengthUnit}</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity to Add *
            </label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
              min="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              New Batch Number
            </label>
            <input
              type="text"
              value={batchNumber}
              onChange={(e) => setBatchNumber(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Leave blank to keep existing"
              disabled={loading}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              New Expiry Date
            </label>
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              New Cost Price (KES)
            </label>
            <input
              type="number"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
              min="0"
              step="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
          </div>
          
          <div className="bg-gray-50 p-4 rounded-md">
            <p className="text-sm text-gray-600">
              New stock will be: <span className="font-semibold">{drug.stockQuantity + quantity} {drug.packageUnit}</span>
            </p>
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
              disabled={loading || quantity <= 0}
            >
              {loading ? 'Processing...' : 'Restock Drug'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Dispense Modal Component
function DispenseModal({ drug, onClose, onUpdate }: { 
  drug: DrugResponse; 
  onClose: () => void; 
  onUpdate: () => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const [patientName, setPatientName] = useState('');
  const [prescriptionNumber, setPrescriptionNumber] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!patientName.trim()) {
      window.showToast?.("Please enter patient name", "error");
      return;
    }
    
    if (quantity <= 0 || quantity > drug.stockQuantity) {
      window.showToast?.("Invalid quantity", "error");
      return;
    }
    
    setLoading(true);
    
    try {
      const updatedDrug = {
        ...drug,
        stockQuantity: drug.stockQuantity - quantity
      };
      
      await pharmacyApi.updateDrug(drug.id, updatedDrug as any);
      window.showToast?.(`Dispensed ${quantity} ${drug.packageUnit} of ${drug.drugName}`, "success");
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error dispensing drug:', error);
      window.showToast?.("Failed to dispense drug. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">Dispense Drug</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            disabled={loading}
          >
            ✕
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-blue-50 p-4 rounded-md">
            <h3 className="font-medium text-blue-800">{drug.drugName}</h3>
            <p className="text-sm text-blue-600">Available Stock: {drug.stockQuantity} {drug.packageUnit}</p>
            <p className="text-sm text-blue-600">Strength: {drug.strength} {drug.strengthUnit}</p>
            <p className="text-sm text-blue-600">Selling Price: KES {drug.sellingPrice.toFixed(2)}</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Patient Name *
            </label>
            <input
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity to Dispense *
            </label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              min="1"
              max={drug.stockQuantity}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Prescription Number
            </label>
            <input
              type="text"
              value={prescriptionNumber}
              onChange={(e) => setPrescriptionNumber(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Doctor's Name
            </label>
            <input
              type="text"
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
          </div>
          
          <div className="bg-gray-50 p-4 rounded-md">
            <p className="text-sm text-gray-600">
              Total Amount: <span className="font-semibold">KES {(quantity * drug.sellingPrice).toFixed(2)}</span>
            </p>
            <p className="text-sm text-gray-600">
              New stock after dispensing: <span className="font-semibold">{drug.stockQuantity - quantity} {drug.packageUnit}</span>
            </p>
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
              disabled={loading || quantity > drug.stockQuantity}
            >
              {loading ? 'Processing...' : 'Dispense Drug'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Delete Drug Modal Component
function DeleteDrugModal({ drug, onClose, onUpdate }: { 
  drug: DrugResponse; 
  onClose: () => void; 
  onUpdate: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [confirmationText, setConfirmationText] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await pharmacyApi.deleteDrug(drug.id);
      window.showToast?.("Drug deleted successfully!", "success");
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error deleting drug:', error);
      window.showToast?.("Failed to delete drug. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const isConfirmed = confirmationText === drug.drugName;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">Delete Drug</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            disabled={loading}
          >
            ✕
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-red-50 p-4 rounded-md">
            <h3 className="font-medium text-red-800">Warning: This action cannot be undone</h3>
            <p className="text-sm text-red-600 mt-1">
              You are about to permanently delete this drug from your pharmacy inventory.
            </p>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-md">
            <h3 className="font-medium text-gray-800">{drug.drugName}</h3>
            <p className="text-sm text-gray-600">Generic: {drug.genericName}</p>
            <p className="text-sm text-gray-600">Category: {drug.category}</p>
            <p className="text-sm text-gray-600">Current Stock: {drug.stockQuantity}</p>
            <p className="text-sm text-gray-600">Batch: {drug.batchNumber}</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type <span className="font-bold">{drug.drugName}</span> to confirm deletion
            </label>
            <input
              type="text"
              value={confirmationText}
              onChange={(e) => setConfirmationText(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
              placeholder={`Enter "${drug.drugName}" to confirm`}
            />
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
              disabled={loading || !isConfirmed}
            >
              {loading ? 'Deleting...' : 'Delete Permanently'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}