"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Calculator, Download, Filter, Plus, RefreshCw, Search, SlidersHorizontal } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/use-toast"
import axios from "axios"
import { format } from "date-fns"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

// Define the GatewayPartner type
interface GatewayPartner {
  id: string
  name: string
  agreementType: string
  rate: string
  transactionVolume: number
  calculatedCommission: number
  status: string
  description?: string
  contactEmail?: string
  contactPhone?: string
  website?: string
  apiKey?: string
  secretKey?: string
  isActive?: boolean
}

// Mock data for initial display
const mockPartners = [
  {
    id: "1",
    name: "Acme Payments",
    agreementType: "Percentage",
    rate: "2.5%",
    transactionVolume: 980456.78,
    calculatedCommission: 24511.42,
    status: "Active",
  },
  {
    id: "2",
    name: "Global Transact",
    agreementType: "Tiered",
    rate: "1.8% - 2.3%",
    transactionVolume: 876543.21,
    calculatedCommission: 18234.56,
    status: "Active",
  },
  {
    id: "3",
    name: "PayFast Solutions",
    agreementType: "Fixed + Percentage",
    rate: "$500 + 1.5%",
    transactionVolume: 765432.10,
    calculatedCommission: 15981.48,
    status: "Active",
  },
  {
    id: "4",
    name: "QuickPay Network",
    agreementType: "Percentage",
    rate: "2.1%",
    transactionVolume: 654321.09,
    calculatedCommission: 13740.74,
    status: "Active",
  },
  {
    id: "5",
    name: "SecurePay Gateway",
    agreementType: "Tiered",
    rate: "1.5% - 2.0%",
    transactionVolume: 543210.98,
    calculatedCommission: 9777.80,
    status: "Active",
  },
  {
    id: "6",
    name: "FastTrack Payments",
    agreementType: "Fixed + Percentage",
    rate: "$300 + 1.7%",
    transactionVolume: 432109.87,
    calculatedCommission: 7645.87,
    status: "Inactive",
  },
  {
    id: "7",
    name: "EasyPay Solutions",
    agreementType: "Percentage",
    rate: "1.9%",
    transactionVolume: 321098.76,
    calculatedCommission: 6100.88,
    status: "Active",
  },
]

export function GatewayPartnerCommission() {
  const [selectedPartner, setSelectedPartner] = useState<string | null>(null)
  const [isAddPartnerOpen, setIsAddPartnerOpen] = useState(false)
  const [isCalculating, setIsCalculating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [newPartner, setNewPartner] = useState<Partial<GatewayPartner>>({
    name: "",
    agreementType: "Percentage",
    rate: "",
    status: "Active",
    isActive: true,
    description: "",
    contactEmail: "",
    contactPhone: "",
    website: "",
    apiKey: "",
    secretKey: ""
  })
  
  // Commission calculation state
  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(null)
  const [agreementType, setAgreementType] = useState<string>("")
  const [rate, setRate] = useState<string>("")
  const [transactionCount, setTransactionCount] = useState<number>(0)
  const [transactionVolume, setTransactionVolume] = useState<number>(0)
  const [calculatedCommission, setCalculatedCommission] = useState<number>(0)
  const [timePeriod, setTimePeriod] = useState<string>("monthly")
  const [startDate, setStartDate] = useState<string>("")
  const [endDate, setEndDate] = useState<string>("")
  const [error, setError] = useState<string | null>(null)

  // Get the query client
  const queryClient = useQueryClient()

  // Fetch partners using React Query
  const { data: partners = [], isLoading: isLoadingPartners } = useQuery({
    queryKey: ['gatewayPartners'],
    queryFn: async () => {
      try {
        const response = await axios.get('/api/gateway-partners')
        return response.data
      } catch (error) {
        console.error('Error fetching partners:', error)
        // Fallback to mock data if API fails
        toast({
          title: "Error",
          description: "Failed to load partners. Using mock data instead.",
          variant: "destructive"
        })
        return mockPartners
      }
    }
  })

  // Fetch saved commission calculations using React Query
  const { data: savedCalculations = [] } = useQuery({
    queryKey: ['savedCalculations'],
    queryFn: async () => {
      try {
        const response = await axios.get('/api/gateway-partners/commission')
        return response.data
      } catch (error) {
        console.error('Error fetching saved calculations:', error)
        // Add mock data for saved calculations if API fails
        const mockSavedCalculations = [
          {
            id: "1",
            partnerId: "1",
            partnerName: "Acme Payments",
            startDate: new Date(2023, 0, 1),
            endDate: new Date(2023, 0, 31),
            transactionCount: 1250,
            transactionVolume: 980456.78,
            calculatedCommission: 24511.42,
            calculatedAt: new Date(2023, 0, 31, 15, 30)
          },
          {
            id: "2",
            partnerId: "2",
            partnerName: "Global Transact",
            startDate: new Date(2023, 0, 1),
            endDate: new Date(2023, 0, 31),
            transactionCount: 980,
            transactionVolume: 876543.21,
            calculatedCommission: 18234.56,
            calculatedAt: new Date(2023, 0, 31, 16, 45)
          },
          {
            id: "3",
            partnerId: "3",
            partnerName: "PayFast Solutions",
            startDate: new Date(2023, 0, 1),
            endDate: new Date(2023, 0, 31),
            transactionCount: 750,
            transactionVolume: 765432.10,
            calculatedCommission: 15981.48,
            calculatedAt: new Date(2023, 0, 31, 17, 15)
          }
        ]
        toast({
          title: "Error",
          description: "Failed to load saved calculations. Using mock data instead.",
          variant: "destructive"
        })
        return mockSavedCalculations
      }
    }
  })

  // Add default date range when component mounts
  useEffect(() => {
    // Set default date range to current month
    const today = new Date()
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0)
    
    setStartDate(firstDayOfMonth.toISOString().split('T')[0])
    setEndDate(lastDayOfMonth.toISOString().split('T')[0])
  }, [])

  // Add a useEffect to log the current state for debugging
  useEffect(() => {
    console.log('Current state:', {
      selectedPartner,
      selectedPartnerId,
      partners,
      transactionCount,
      transactionVolume,
      calculatedCommission
    });
  }, [selectedPartner, selectedPartnerId, partners, transactionCount, transactionVolume, calculatedCommission]);

  // Mutation for calculating commission
  const calculateCommissionMutation = useMutation({
    mutationFn: async ({ partnerId, startDate, endDate, timePeriod }: { 
      partnerId: string, 
      startDate: string, 
      endDate: string, 
      timePeriod: string 
    }) => {
      setIsCalculating(true);
      setError(null);
      
      // Format dates for API request
      const formattedStartDate = new Date(startDate).toISOString();
      const formattedEndDate = new Date(endDate).toISOString();
      
      console.log('Fetching transaction data with params:', {
        partnerId,
        startDate: formattedStartDate,
        endDate: formattedEndDate,
        timePeriod
      });
      
      // Make API request to get transactions
      const response = await axios.get(`/api/gateway-partners/calculate`, {
        params: {
          partnerId,
          startDate: formattedStartDate,
          endDate: formattedEndDate,
          timePeriod
        }
      });
      
      return response.data;
    },
    onSuccess: (data) => {
      console.log('Transaction data response:', data);
      
      // Update state with the response data
      const { 
        agreementType, 
        rate, 
        transactionCount, 
        transactionVolume, 
        calculatedCommission 
      } = data;
      
      // Update the calculator state
      setAgreementType(agreementType);
      setRate(rate);
      setTransactionCount(transactionCount);
      setTransactionVolume(transactionVolume);
      setCalculatedCommission(calculatedCommission);
      
      // Update the partners array with the new data
      queryClient.setQueryData(['gatewayPartners'], (oldData: GatewayPartner[] | undefined) => {
        if (!oldData) return [];
        return oldData.map(partner => 
          partner.id === selectedPartnerId 
            ? { 
                ...partner, 
                transactionVolume, 
                calculatedCommission 
              } 
            : partner
        );
      });
      
      toast({
        title: "Commission Calculated",
        description: `Commission calculated successfully for ${selectedPartner} from ${new Date(startDate).toLocaleDateString()} to ${new Date(endDate).toLocaleDateString()}.`,
      });
    },
    onError: (error) => {
      console.error('Error fetching transaction data:', error);
      setError('Failed to fetch transaction data');
      toast({
        title: "Error",
        description: "Failed to fetch transaction data. Please try again.",
        variant: "destructive"
      });
    },
    onSettled: () => {
      setIsCalculating(false);
    }
  });

  // Mutation for saving calculation
  const saveCalculationMutation = useMutation({
    mutationFn: async () => {
      if (!selectedPartnerId || !selectedPartner) return null;
      
      setIsSaving(true);
      
      // Prepare data for saving
      const calculationData = {
        partnerId: selectedPartnerId,
        partnerName: selectedPartner,
        startDate: startDate ? new Date(startDate) : new Date(),
        endDate: endDate ? new Date(endDate) : new Date(),
        transactionCount,
        transactionVolume,
        calculatedCommission,
        timePeriod
      };
      
      // Save to database
      const response = await axios.post('/api/gateway-partners/commission', calculationData);
      return response.data;
    },
    onSuccess: (data) => {
      if (!data) return;
      
      // Update the saved calculations query
      queryClient.setQueryData(['savedCalculations'], (oldData: any[] | undefined) => {
        if (!oldData) return [data];
        return [data, ...oldData];
      });
      
      toast({
        title: "Calculation Saved",
        description: `Commission calculation for ${selectedPartner} has been saved to the database.`,
      });
    },
    onError: (error) => {
      console.error('Error saving calculation:', error);
      toast({
        title: "Error",
        description: "Failed to save calculation to the database. Please try again.",
        variant: "destructive"
      });
    },
    onSettled: () => {
      setIsSaving(false);
    }
  });

  // Mutation for adding a new partner
  const addPartnerMutation = useMutation({
    mutationFn: async (partnerData: Partial<GatewayPartner>) => {
      // Validate required fields
      if (!partnerData.name || !partnerData.rate) {
        throw new Error("Name and rate are required fields.");
      }
      
      // Send request to API
      const response = await axios.post('/api/gateway-partners', partnerData);
      return response.data;
    },
    onSuccess: (data) => {
      console.log("Partner added successfully:", data);
      
      // Update the partners query
      queryClient.setQueryData(['gatewayPartners'], (oldData: GatewayPartner[] | undefined) => {
        if (!oldData) return [data];
        return [...oldData, data];
      });
      
      // Reset form
      setNewPartner({
        name: "",
        agreementType: "Percentage",
        rate: "",
        status: "Active",
        isActive: true,
        description: "",
        contactEmail: "",
        contactPhone: "",
        website: "",
        apiKey: "",
        secretKey: ""
      });
      
      // Close dialog
      setIsAddPartnerOpen(false);
      
      toast({
        title: "Partner Added",
        description: `${data.name} has been added successfully.`,
      });
    },
    onError: (error: any) => {
      console.error('Error adding partner:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to add partner. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handlePartnerSelect = (partnerName: string) => {
    console.log('Selecting partner:', partnerName);
    setSelectedPartner(partnerName);
    
    // Find the partner ID from the name
    const partner = partners.find(p => p.name === partnerName);
    console.log('Found partner:', partner);
    
    if (partner) {
      setSelectedPartnerId(partner.id);
      // Set the agreement type and rate from the selected partner
      setAgreementType(partner.agreementType);
      setRate(partner.rate);
      
      // Reset transaction data for the new partner
      setTransactionCount(0);
      setTransactionVolume(0);
      setCalculatedCommission(0);
      
      // Ensure we have valid dates before fetching
      if (startDate && endDate) {
        // Fetch transaction data for this partner
        calculateCommissionMutation.mutate({
          partnerId: partner.id,
          startDate,
          endDate,
          timePeriod
        });
      } else {
        toast({
          title: "Date Range Required",
          description: "Please select a date range before calculating commission.",
          variant: "destructive"
        });
      }
    }
  };

  const handleDateRangeChange = (period: string) => {
    setTimePeriod(period)
    
    // Set date range based on period
    const today = new Date()
    let start = new Date()
    let end = new Date()
    
    switch (period) {
      case 'daily':
        start = today
        end = today
        break
      case 'weekly':
        start = new Date(today.setDate(today.getDate() - 7))
        end = new Date()
        break
      case 'monthly':
        start = new Date(today.getFullYear(), today.getMonth(), 1)
        end = new Date(today.getFullYear(), today.getMonth() + 1, 0)
        break
      case 'quarterly':
        const quarter = Math.floor(today.getMonth() / 3)
        start = new Date(today.getFullYear(), quarter * 3, 1)
        end = new Date(today.getFullYear(), (quarter + 1) * 3, 0)
        break
      case 'yearly':
        start = new Date(today.getFullYear(), 0, 1)
        end = new Date(today.getFullYear(), 11, 31)
        break
    }
    
    setStartDate(start.toISOString().split('T')[0])
    setEndDate(end.toISOString().split('T')[0])
    
    // If a partner is selected, recalculate with new date range
    if (selectedPartnerId) {
      calculateCommissionMutation.mutate({
        partnerId: selectedPartnerId,
        startDate: start.toISOString().split('T')[0],
        endDate: end.toISOString().split('T')[0],
        timePeriod: period
      });
    }
  }

  // Add a function to manually trigger calculation for a specific partner
  const handleCalculateForPartner = (partnerId: string, partnerName: string) => {
    console.log('Calculating for partner:', partnerName, partnerId);
    setSelectedPartner(partnerName);
    setSelectedPartnerId(partnerId);
    
    // Find the partner
    const partner = partners.find(p => p.id === partnerId);
    if (partner) {
      console.log('Partner details:', partner);
      // Set the agreement type and rate from the selected partner
      setAgreementType(partner.agreementType);
      setRate(partner.rate);
      
      // Reset transaction data for the new partner
      setTransactionCount(0);
      setTransactionVolume(0);
      setCalculatedCommission(0);
      
      // Ensure we have valid dates before fetching
      if (startDate && endDate) {
        // Fetch transaction data for this partner
        calculateCommissionMutation.mutate({
          partnerId,
          startDate,
          endDate,
          timePeriod
        });
      } else {
        toast({
          title: "Date Range Required",
          description: "Please select a date range before calculating commission.",
          variant: "destructive"
        });
      }
    }
  };

  const handleSaveCalculation = () => {
    saveCalculationMutation.mutate();
  }

  const handleAddPartner = () => {
    addPartnerMutation.mutate(newPartner);
  };

  // Format currency values
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'ZMK'
    }).format(value)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" placeholder="Search partners..." className="w-full pl-8" />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon">
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Dialog open={isAddPartnerOpen} onOpenChange={setIsAddPartnerOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Partner
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Add New Payment Gateway Partner</DialogTitle>
                <DialogDescription>
                  Enter the details for the new payment gateway partner. All fields marked with * are required.
                </DialogDescription>
              </DialogHeader>
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="basic">Basic Information</TabsTrigger>
                  <TabsTrigger value="advanced">Advanced Settings</TabsTrigger>
                </TabsList>
                <TabsContent value="basic" className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Partner Name *</Label>
                      <Input 
                        id="name" 
                        value={newPartner.name} 
                        onChange={(e) => setNewPartner({...newPartner, name: e.target.value})}
                        placeholder="Enter partner name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="agreement-type">Agreement Type *</Label>
                      <Select 
                        value={newPartner.agreementType} 
                        onValueChange={(value) => setNewPartner({...newPartner, agreementType: value})}
                      >
                        <SelectTrigger id="agreement-type">
                          <SelectValue placeholder="Select agreement type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Percentage">Percentage</SelectItem>
                          <SelectItem value="Tiered">Tiered</SelectItem>
                          <SelectItem value="Fixed + Percentage">Fixed + Percentage</SelectItem>
                          <SelectItem value="Fixed">Fixed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="rate">Rate *</Label>
                      <Input 
                        id="rate" 
                        value={newPartner.rate} 
                        onChange={(e) => setNewPartner({...newPartner, rate: e.target.value})}
                        placeholder="e.g., 2.5% or $500 + 1.5%"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="status">Status</Label>
                      <div className="flex items-center space-x-2 pt-2">
                        <Switch 
                          id="status" 
                          checked={newPartner.isActive} 
                          onCheckedChange={(checked) => setNewPartner({...newPartner, isActive: checked})}
                        />
                        <Label htmlFor="status">{newPartner.isActive ? "Active" : "Inactive"}</Label>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea 
                      id="description" 
                      value={newPartner.description} 
                      onChange={(e) => setNewPartner({...newPartner, description: e.target.value})}
                      placeholder="Enter partner description"
                    />
                  </div>
                </TabsContent>
                <TabsContent value="advanced" className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="contact-email">Contact Email</Label>
                      <Input 
                        id="contact-email" 
                        type="email"
                        value={newPartner.contactEmail} 
                        onChange={(e) => setNewPartner({...newPartner, contactEmail: e.target.value})}
                        placeholder="contact@example.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contact-phone">Contact Phone</Label>
                      <Input 
                        id="contact-phone" 
                        value={newPartner.contactPhone} 
                        onChange={(e) => setNewPartner({...newPartner, contactPhone: e.target.value})}
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input 
                      id="website" 
                      value={newPartner.website} 
                      onChange={(e) => setNewPartner({...newPartner, website: e.target.value})}
                      placeholder="https://example.com"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="api-key">API Key</Label>
                      <Input 
                        id="api-key" 
                        value={newPartner.apiKey} 
                        onChange={(e) => setNewPartner({...newPartner, apiKey: e.target.value})}
                        placeholder="Enter API key"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="secret-key">Secret Key</Label>
                      <Input 
                        id="secret-key" 
                        type="password"
                        value={newPartner.secretKey} 
                        onChange={(e) => setNewPartner({...newPartner, secretKey: e.target.value})}
                        placeholder="Enter secret key"
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddPartnerOpen(false)}>Cancel</Button>
                <Button onClick={handleAddPartner}>Add Partner</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Gateway Partner Commission</CardTitle>
          <CardDescription>Calculate commission for gateway partners based on their agreements</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingPartners ? (
            <div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Partner Name</TableHead>
                  <TableHead>Agreement Type</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead>Transaction Volume</TableHead>
                  <TableHead>Calculated Commission</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {partners.map((partner) => (
                  <TableRow key={partner.id}>
                    <TableCell className="font-medium">{partner.name}</TableCell>
                    <TableCell>{partner.agreementType}</TableCell>
                    <TableCell>{partner.rate}</TableCell>
                    <TableCell>{formatCurrency(partner.transactionVolume)}</TableCell>
                    <TableCell>{formatCurrency(partner.calculatedCommission)}</TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          partner.status === "Active"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                            : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                        }`}
                      >
                        {partner.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleCalculateForPartner(partner.id, partner.name)}>
                        <Calculator className="h-4 w-4 mr-2" />
                        Calculate
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {selectedPartner && (
        <Card>
          <CardHeader>
            <CardTitle>Commission Calculator - {selectedPartner}</CardTitle>
            <CardDescription>Calculate commission based on transaction volume and agreement terms</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="agreement-type">Agreement Type</Label>
                  <Input id="agreement-type" value={agreementType} readOnly />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rate">Rate</Label>
                  <Input id="rate" value={rate} readOnly />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="transaction-volume">Transaction Volume</Label>
                  <Input id="transaction-volume" value={formatCurrency(transactionVolume)} readOnly />
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="time-period">Time Period</Label>
                  <Select value={timePeriod} onValueChange={handleDateRangeChange}>
                    <SelectTrigger id="time-period">
                      <SelectValue placeholder="Select time period" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="transaction-count">Transaction Count</Label>
                  <Input id="transaction-count" value={transactionCount} readOnly />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="start-date">Start Date</Label>
                  <Input 
                    id="start-date" 
                    type="date" 
                    value={startDate} 
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      if (selectedPartnerId && e.target.value && endDate) {
                        calculateCommissionMutation.mutate({
                          partnerId: selectedPartnerId,
                          startDate: e.target.value,
                          endDate,
                          timePeriod
                        });
                      }
                    }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="end-date">End Date</Label>
                  <Input 
                    id="end-date" 
                    type="date" 
                    value={endDate} 
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      if (selectedPartnerId && startDate && e.target.value) {
                        calculateCommissionMutation.mutate({
                          partnerId: selectedPartnerId,
                          startDate,
                          endDate: e.target.value,
                          timePeriod
                        });
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <div className="text-2xl font-bold">
              Calculated Commission: <span className="text-primary">{formatCurrency(calculatedCommission)}</span>
            </div>
            <div className="space-x-2">
              <Button variant="outline" onClick={() => setSelectedPartner(null)}>
                Cancel
              </Button>
              <Button 
                onClick={() => selectedPartnerId && calculateCommissionMutation.mutate({
                  partnerId: selectedPartnerId,
                  startDate,
                  endDate,
                  timePeriod
                })}
                disabled={isCalculating}
                className="mr-2"
              >
                {isCalculating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Calculating...
                  </>
                ) : (
                  "Recalculate"
                )}
              </Button>
              <Button 
                onClick={handleSaveCalculation}
                disabled={isCalculating || isSaving || calculatedCommission === 0}
              >
                {isSaving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving...
                  </>
                ) : (
                  "Save Calculation"
                )}
              </Button>
            </div>
          </CardFooter>
        </Card>
      )}

      {savedCalculations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Saved Calculations</CardTitle>
            <CardDescription>Previously saved commission calculations from the database</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Partner</TableHead>
                  <TableHead>Date Range</TableHead>
                  <TableHead>Transaction Count</TableHead>
                  <TableHead>Transaction Volume</TableHead>
                  <TableHead>Commission</TableHead>
                  <TableHead>Calculated On</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {savedCalculations.map((calc) => (
                  <TableRow key={calc.id}>
                    <TableCell className="font-medium">{calc.partnerName}</TableCell>
                    <TableCell>
                      {format(new Date(calc.startDate), 'MMM d, yyyy')} - {format(new Date(calc.endDate), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>{calc.transactionCount}</TableCell>
                    <TableCell>{formatCurrency(calc.transactionVolume)}</TableCell>
                    <TableCell>{formatCurrency(calc.calculatedCommission)}</TableCell>
                    <TableCell>{format(new Date(calc.calculatedAt), 'MMM d, yyyy HH:mm')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

