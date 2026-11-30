import { createFileRoute } from '@tanstack/react-router'
import { useState, useMemo } from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Slider } from '../components/ui/slider'
import { Label } from '../components/ui/label'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '../components/ui/select'

export const Route = createFileRoute('/calculator')({ component: CalculatorPage })

/* ─────────── utils ─────────── */
function formatCurrency(n: number) {
  return new Intl.NumberFormat('en-SG', {
    style: 'currency',
    currency: 'SGD',
    maximumFractionDigits: 0,
  }).format(n)
}

function formatNumber(n: number) {
  return new Intl.NumberFormat('en-SG').format(Math.round(n))
}

/* ─────────── Mortgage Calculator ─────────── */

type BuyerProfile = 'sc-first' | 'sc-second' | 'sc-third' | 'spr-first' | 'spr-second' | 'foreigner'

function computeBSD(price: number) {
  if (price <= 180000) return price * 0.01
  if (price <= 360000) return 1800 + (price - 180000) * 0.02
  if (price <= 1000000) return 5400 + (price - 360000) * 0.03
  if (price <= 1500000) return 24600 + (price - 1000000) * 0.04
  if (price <= 3000000) return 44600 + (price - 1500000) * 0.05
  return 119600 + (price - 3000000) * 0.06
}

function computeABSD(price: number, profile: BuyerProfile) {
  const rates: Record<BuyerProfile, number> = {
    'sc-first': 0,
    'sc-second': 0.20,
    'sc-third': 0.30,
    'spr-first': 0.05,
    'spr-second': 0.30,
    'foreigner': 0.60,
  }
  return price * rates[profile]
}

function monthlyInstallment(principal: number, annualRate: number, years: number) {
  const r = annualRate / 12 / 100
  const n = years * 12
  if (r === 0) return principal / n
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
}

function MortgageCalculator() {
  const [price, setPrice] = useState(1200000)
  const [downPaymentPct, setDownPaymentPct] = useState(25)
  const [interestRate, setInterestRate] = useState(3.5)
  const [tenure, setTenure] = useState(25)
  const [profile, setProfile] = useState<BuyerProfile>('sc-first')

  const downPayment = price * (downPaymentPct / 100)
  const loanAmount = price - downPayment
  const monthly = monthlyInstallment(loanAmount, interestRate, tenure)
  const bsd = computeBSD(price)
  const absd = computeABSD(price, profile)
  const totalStampDuty = bsd + absd
  const cashUpfront = downPayment + totalStampDuty

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      {/* inputs */}
      <div className="flex flex-col gap-5">
        <div className="space-y-1.5">
          <Label>Property Price (SGD)</Label>
          <Input
            type="number"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            min={100000}
            step={10000}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between">
            <Label>Down Payment</Label>
            <span className="text-xs text-muted-foreground">{downPaymentPct}% · {formatCurrency(downPayment)}</span>
          </div>
          <Slider
            value={[downPaymentPct]}
            onValueChange={(v) => setDownPaymentPct(v[0])}
            min={5}
            max={75}
            step={1}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between">
            <Label>Interest Rate</Label>
            <span className="text-xs text-muted-foreground">{interestRate.toFixed(2)}%</span>
          </div>
          <Slider
            value={[interestRate]}
            onValueChange={(v) => setInterestRate(v[0])}
            min={0.5}
            max={6}
            step={0.05}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between">
            <Label>Loan Tenure</Label>
            <span className="text-xs text-muted-foreground">{tenure} years</span>
          </div>
          <Slider
            value={[tenure]}
            onValueChange={(v) => setTenure(v[0])}
            min={5}
            max={35}
            step={1}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Buyer Profile</Label>
          <Select value={profile} onValueChange={(v) => setProfile(v as BuyerProfile)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sc-first">Singapore Citizen — 1st Property</SelectItem>
              <SelectItem value="sc-second">Singapore Citizen — 2nd Property</SelectItem>
              <SelectItem value="sc-third">Singapore Citizen — 3rd+ Property</SelectItem>
              <SelectItem value="spr-first">SPR — 1st Property</SelectItem>
              <SelectItem value="spr-second">SPR — 2nd+ Property</SelectItem>
              <SelectItem value="foreigner">Foreigner</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* summary */}
      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Installment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-heading font-semibold">{formatCurrency(monthly)}</div>
            <div className="text-xs text-muted-foreground mt-1">per month · {tenure} years</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cash Upfront</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Down Payment ({downPaymentPct}%)</span>
              <span>{formatCurrency(downPayment)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Buyer Stamp Duty (BSD)</span>
              <span>{formatCurrency(bsd)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Additional Stamp Duty (ABSD)</span>
              <span>{formatCurrency(absd)}</span>
            </div>
            <div className="border-t pt-2 mt-1 flex justify-between text-sm font-medium">
              <span>Total Upfront</span>
              <span>{formatCurrency(cashUpfront)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Loan Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Loan Amount</span>
              <span>{formatCurrency(loanAmount)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Total Interest (est.)</span>
              <span>{formatCurrency(monthly * tenure * 12 - loanAmount)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Total Repayment</span>
              <span>{formatCurrency(monthly * tenure * 12)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

/* ─────────── Renovation Calculator ─────────── */

type PropertyType = 'hdb' | 'condo' | 'landed'
type RenoScope = 'light' | 'moderate' | 'extensive'
type RenoQuality = 'budget' | 'mid' | 'high'

const BASE_RATES: Record<PropertyType, Record<RenoScope, Record<RenoQuality, number>>> = {
  hdb: {
    light: { budget: 25, mid: 40, high: 65 },
    moderate: { budget: 45, mid: 70, high: 110 },
    extensive: { budget: 70, mid: 110, high: 170 },
  },
  condo: {
    light: { budget: 30, mid: 50, high: 80 },
    moderate: { budget: 55, mid: 85, high: 130 },
    extensive: { budget: 85, mid: 135, high: 200 },
  },
  landed: {
    light: { budget: 35, mid: 60, high: 95 },
    moderate: { budget: 65, mid: 105, high: 160 },
    extensive: { budget: 100, mid: 160, high: 250 },
  },
}

function RenoCalculator() {
  const [propType, setPropType] = useState<PropertyType>('hdb')
  const [sqft, setSqft] = useState(1000)
  const [scope, setScope] = useState<RenoScope>('moderate')
  const [quality, setQuality] = useState<RenoQuality>('mid')
  const [rooms, setRooms] = useState(3)

  const ratePerSqft = BASE_RATES[propType][scope][quality]
  const totalCost = ratePerSqft * sqft

  const breakdown = useMemo(() => {
    const kitchenPct = propType === 'landed' ? 0.18 : 0.22
    const bathPct = propType === 'hdb' ? 0.20 : propType === 'condo' ? 0.18 : 0.15
    const livingPct = 0.25
    const bedroomPct = 1 - kitchenPct - bathPct - livingPct
    return {
      kitchen: totalCost * kitchenPct,
      bathrooms: totalCost * bathPct,
      living: totalCost * livingPct,
      bedrooms: totalCost * bedroomPct,
    }
  }, [totalCost, propType])

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      {/* inputs */}
      <div className="flex flex-col gap-5">
        <div className="space-y-1.5">
          <Label>Property Type</Label>
          <Select value={propType} onValueChange={(v) => setPropType(v as PropertyType)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="hdb">HDB</SelectItem>
              <SelectItem value="condo">Condominium</SelectItem>
              <SelectItem value="landed">Landed / Terrace</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Property Size (sqft)</Label>
          <Input
            type="number"
            value={sqft}
            onChange={(e) => setSqft(Number(e.target.value))}
            min={300}
            step={50}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Number of Bedrooms</Label>
          <Input
            type="number"
            value={rooms}
            onChange={(e) => setRooms(Number(e.target.value))}
            min={1}
            max={10}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Renovation Scope</Label>
          <Select value={scope} onValueChange={(v) => setScope(v as RenoScope)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="light">Light — paint, fixtures, minor touch-ups</SelectItem>
              <SelectItem value="moderate">Moderate — new floors, carpentry, some hacking</SelectItem>
              <SelectItem value="extensive">Extensive — full gut, reconfiguration, bespoke</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Finish Quality</Label>
          <Select value={quality} onValueChange={(v) => setQuality(v as RenoQuality)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="budget">Budget — value materials, standard brands</SelectItem>
              <SelectItem value="mid">Mid-range — quality laminates, solid surfaces</SelectItem>
              <SelectItem value="high">High-end — marble, veneer, imported fittings</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* summary */}
      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Estimated Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-heading font-semibold">{formatCurrency(totalCost)}</div>
            <div className="text-xs text-muted-foreground mt-1">
              S${ratePerSqft} per sqft · {formatNumber(sqft)} sqft
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Kitchen</span>
              <span>{formatCurrency(breakdown.kitchen)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Bathrooms</span>
              <span>{formatCurrency(breakdown.bathrooms)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Living / Common</span>
              <span>{formatCurrency(breakdown.living)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Bedrooms</span>
              <span>{formatCurrency(breakdown.bedrooms)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Allowances</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-muted-foreground">
            <div className="flex justify-between">
              <span>Contingency (10%)</span>
              <span className="text-foreground">{formatCurrency(totalCost * 0.10)}</span>
            </div>
            <div className="flex justify-between">
              <span>Furniture & Appliances</span>
              <span className="text-foreground">{formatCurrency(totalCost * 0.15)}</span>
            </div>
            <div className="border-t pt-2 mt-1 flex justify-between text-sm font-medium text-foreground">
              <span>All-in Budget</span>
              <span>{formatCurrency(totalCost * 1.25)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

/* ─────────── Page ─────────── */

function CalculatorPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-4 py-10 md:py-16">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-heading font-semibold tracking-tight">Calculators</h1>
          <p className="text-muted-foreground text-xs mt-1">
            Estimate your mortgage and renovation costs before you commit.
          </p>
        </div>

        <Tabs defaultValue="mortgage" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="mortgage">Mortgage</TabsTrigger>
            <TabsTrigger value="renovation">Renovation</TabsTrigger>
          </TabsList>

          <TabsContent value="mortgage">
            <MortgageCalculator />
          </TabsContent>

          <TabsContent value="renovation">
            <RenoCalculator />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
