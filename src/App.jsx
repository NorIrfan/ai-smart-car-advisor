import React, { useEffect, useMemo, useState } from "react";
import {
    Car,
    Home,
    ClipboardList,
    Gauge,
    MapPin,
    FileText,
    RotateCcw,
    ArrowRight,
    Wallet,
    Landmark,
    Shield,
    TrendingUp,
    Star,
    CheckCircle2,
    CircleDollarSign,
} from "lucide-react";

const BRANDS = ["Any", "Perodua", "Proton", "Toyota", "Honda", "Used Car"];

const CAR_CATALOG = [
    { name: "Perodua Axia", brand: "Perodua", type: "City Compact", price: 38600 },
    { name: "Perodua Bezza", brand: "Perodua", type: "Fuel Efficient Sedan", price: 47200 },
    { name: "Proton Saga", brand: "Proton", type: "Budget Sedan", price: 39800 },
    { name: "Perodua Myvi", brand: "Perodua", type: "Reliable Hatchback", price: 54200 },
    { name: "Proton Iriz", brand: "Proton", type: "Urban Hatchback", price: 42500 },
    { name: "Used Car Value Pick", brand: "Used Car", type: "Pre-owned Option", price: 30000 },
];

const DEALERS = [
    {
        name: "Perodua Showroom PJ",
        brand: "Perodua",
        distance: "4.3 km away",
        rating: "4.7 / 5.0",
        mapUrl: "https://www.google.com/maps?q=Perodua+Petaling+Jaya&output=embed",
        locationUrl: "https://www.google.com/maps/search/Perodua+Petaling+Jaya",
    },
    {
        name: "Proton 3S Cheras",
        brand: "Proton",
        distance: "6.1 km away",
        rating: "4.5 / 5.0",
        mapUrl: "https://www.google.com/maps?q=Proton+Cheras&output=embed",
        locationUrl: "https://www.google.com/maps/search/Proton+Cheras",
    },
    {
        name: "Used Car Hub Setapak",
        brand: "Used Car",
        distance: "8.4 km away",
        rating: "4.2 / 5.0",
        mapUrl: "https://www.google.com/maps?q=Used+Car+Setapak&output=embed",
        locationUrl: "https://www.google.com/maps/search/Used+Car+Setapak",
    },
];

const currency = (value) =>
    new Intl.NumberFormat("en-MY", {
        style: "currency",
        currency: "MYR",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

const formatRM = (value) => `RM ${Number(value || 0).toLocaleString("en-MY")}`;

const loadStored = () => {
    try {
        const raw = localStorage.getItem("car-advisor-prototype");
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

const saveStored = (data) => {
    try {
        localStorage.setItem("car-advisor-prototype", JSON.stringify(data));
    } catch {}
};

const baseForm = {
    monthlySalary: "",
    currentSavings: "",
    monthlyExpenses: "",
    monthlyCommitments: "",
    desiredCarPrice: "",
    preferredBrand: "Perodua",
};

function calculateAnalysis(form) {
    const salary = Number(form.monthlySalary || 0);
    const savings = Number(form.currentSavings || 0);
    const expenses = Number(form.monthlyExpenses || 0);
    const commitments = Number(form.monthlyCommitments || 0);
    const targetCar = Number(form.desiredCarPrice || 0);

    const disposableIncome = Math.max(salary - expenses - commitments, 0);
    const conservativeMonthlyCarCost = Math.max(Math.round(disposableIncome * 0.45), 0);
    const stretchMonthlyCarCost = Math.max(Math.round(disposableIncome * 0.65), 0);

    const lowBudget = Math.max(Math.round(conservativeMonthlyCarCost * 72), 12000);
    const highBudget = Math.max(Math.round(stretchMonthlyCarCost * 84), lowBudget + 8000);

    const savingsBufferMonths = salary > 0 ? savings / Math.max(expenses + commitments, 1) : 0;
    let score = 35;
    score += Math.min(disposableIncome / 40, 25);
    score += Math.min(savingsBufferMonths * 8, 20);
    score -= Math.min((commitments / Math.max(salary, 1)) * 50, 20);
    score = Math.max(18, Math.min(92, Math.round(score)));

    const safeLow = Math.round(lowBudget / 1000) * 1000;
    const safeHigh = Math.round(highBudget / 1000) * 1000;

    const desired = targetCar || Math.round((safeLow + safeHigh) / 2);
    const desiredMonthly = Math.round(desired / 72 + desired * 0.0065 + 180);
    const safeMonthlyLow = Math.round(conservativeMonthlyCarCost / 10) * 10;
    const safeMonthlyHigh = Math.round(stretchMonthlyCarCost / 10) * 10;

    const scenarioA = {
        label: `Scenario A: Buying ${formatRM(targetCar || Math.max(safeHigh + 30000, 80000))}`,
        monthly: Math.round((targetCar || Math.max(safeHigh + 30000, 80000)) / 72 + (targetCar || Math.max(safeHigh + 30000, 80000)) * 0.0068 + 190),
        stress: (targetCar || Math.max(safeHigh + 30000, 80000)) > safeHigh ? "HIGH" : "MEDIUM",
    };

    const scenarioBPrice = Math.min(Math.max(safeLow, 30000), safeHigh);
    const scenarioB = {
        label: `Scenario B: Buying ${formatRM(scenarioBPrice)}`,
        monthly: Math.round(scenarioBPrice / 84 + scenarioBPrice * 0.0055 + 160),
        stress: scenarioBPrice <= safeHigh ? "LOW" : "MEDIUM",
    };

    const recommendedCars = CAR_CATALOG.filter((car) => {
        const brandMatch = form.preferredBrand === "Any" || !form.preferredBrand || car.brand === form.preferredBrand;
        return brandMatch && car.price >= safeLow * 0.75 && car.price <= safeHigh * 1.2;
    }).slice(0, 3);

    const fallbackCars = CAR_CATALOG.filter((car) => car.price <= safeHigh).slice(0, 3);

    const recommendedDealers = DEALERS.filter((dealer) =>
        !form.preferredBrand || form.preferredBrand === "Any"
            ? true
            : dealer.brand === form.preferredBrand || dealer.brand === "Used Car"
    );

    const recommendationText =
        score >= 70
            ? `Based on your income and commitments, you can consider keeping your car purchase within ${formatRM(
                safeHigh
            )} while maintaining good financial stability.`
            : `Based on your income and commitments, we recommend keeping your car purchase below ${formatRM(
                safeHigh
            )} to avoid future financial stress.`;

    return {
        disposableIncome,
        conservativeMonthlyCarCost,
        stretchMonthlyCarCost,
        financialHealthScore: score,
        safeCarBudgetLow: safeLow,
        safeCarBudgetHigh: safeHigh,
        recommendedMonthlyLow: safeMonthlyLow,
        recommendedMonthlyHigh: safeMonthlyHigh,
        desiredMonthly,
        scenarioA,
        scenarioB,
        recommendedCars: recommendedCars.length ? recommendedCars : fallbackCars,
        recommendedDealers: recommendedDealers.length ? recommendedDealers : DEALERS,
        recommendationText,
    };
}

const navItems = [
    { key: "home", label: "Home", icon: Home },
    { key: "input", label: "Input", icon: ClipboardList },
    { key: "analysis", label: "Analysis", icon: Gauge },
    { key: "dealerships", label: "Dealerships", icon: MapPin },
    { key: "summary", label: "Summary", icon: FileText },
];

function Shell({ currentPage, setCurrentPage, onReset, children }) {
    const progressIndex = navItems.findIndex((item) => item.key === currentPage);
    const progress = ((progressIndex + 1) / navItems.length) * 100;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <div
                className="min-h-screen bg-[linear-gradient(rgba(15,23,42,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.05)_1px,transparent_1px)] bg-[size:28px_28px]"
            >
                <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
                    <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className="rounded-2xl bg-indigo-600 p-3 text-white shadow-lg shadow-indigo-500/30">
                                <Car className="h-5 w-5" />
                            </div>
                            <div>
                                <div className="text-xs font-extrabold uppercase tracking-[0.24em] text-indigo-600">AI Smart Car Advisor</div>
                                <div className="text-xs text-slate-500">Hackathon Prototype</div>
                            </div>
                        </div>

                        <nav className="ml-auto hidden items-center gap-2 md:flex">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const active = currentPage === item.key;
                                return (
                                    <button
                                        key={item.key}
                                        onClick={() => setCurrentPage(item.key)}
                                        className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-all ${
                                            active
                                                ? "bg-slate-900 text-white shadow"
                                                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                        }`}
                                    >
                                        <Icon className="h-4 w-4" />
                                        {item.label}
                                    </button>
                                );
                            })}
                        </nav>

                        <button
                            onClick={onReset}
                            className="rounded-full bg-rose-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-rose-600"
                        >
                            Start Over
                        </button>
                    </div>
                    <div className="mx-auto max-w-6xl px-6 pb-3">
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
                            <div className="h-full rounded-full bg-indigo-600 transition-all duration-500" style={{ width: `${progress}%` }} />
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
            </div>
        </div>
    );
}

function SectionLabel({ children, tone = "indigo" }) {
    const map = {
        indigo: "bg-indigo-100 text-indigo-700",
        green: "bg-emerald-100 text-emerald-700",
    };
    return (
        <span className={`inline-flex rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] ${map[tone]}`}>
      {children}
    </span>
    );
}

function LandingPage({ setCurrentPage }) {
    return (
        <div className="space-y-12">
            <section className="grid gap-8 rounded-[2rem] bg-gradient-to-br from-slate-100 to-slate-200/60 p-8 shadow-sm md:grid-cols-[1.2fr_0.8fr] md:p-10">
                <div className="flex flex-col justify-center">
                    <SectionLabel>Fintech AI Prototype</SectionLabel>
                    <h1 className="mt-5 max-w-3xl text-5xl font-black leading-tight tracking-tight text-slate-900 md:text-6xl">
                        Find out if you can truly afford your next car.
                    </h1>
                    <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
                        Young adults often focus on monthly installments only. This advisor simulates your real car ownership cost so you can buy with confidence and avoid future stress.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-4">
                        <button
                            onClick={() => setCurrentPage("input")}
                            className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-7 py-4 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-slate-900"
                        >
                            Start Affordability Check <ArrowRight className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => setCurrentPage("analysis")}
                            className="rounded-full border border-slate-300 bg-white px-7 py-4 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                        >
                            View Demo Analysis
                        </button>
                    </div>
                </div>

                <div className="rounded-[2rem] bg-white/70 p-4 shadow-sm">
                    <div className="relative overflow-hidden rounded-[1.75rem] border border-white/60 bg-slate-200">
                        <img
                            src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
                            alt="Young driver"
                            className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-slate-900/55 px-4 py-3 text-white backdrop-blur-sm">
                            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-200">Smart Insight</div>
                            <div className="mt-1 text-lg font-semibold">Car budget clarity in minutes</div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="grid gap-6 md:grid-cols-3">
                {[
                    {
                        icon: Wallet,
                        title: "See your real affordability",
                        body: "Beyond monthly installment: we include fuel, insurance, and maintenance impact.",
                    },
                    {
                        icon: TrendingUp,
                        title: "AI-style financial simulation",
                        body: "Get a confidence score and stress scenarios before you commit.",
                    },
                    {
                        icon: Shield,
                        title: "Safe recommendation, not hype",
                        body: "Recommendations prioritize financial stability for early-career buyers.",
                    },
                ].map((item) => {
                    const Icon = item.icon;
                    return (
                        <div key={item.title} className="rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-md">
                            <div className="inline-flex rounded-2xl bg-indigo-100 p-3 text-indigo-600">
                                <Icon className="h-5 w-5" />
                            </div>
                            <h3 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">{item.title}</h3>
                            <p className="mt-3 text-base leading-7 text-slate-600">{item.body}</p>
                        </div>
                    );
                })}
            </section>

            <section className="grid gap-6 rounded-[2rem] bg-slate-950 p-7 text-white shadow-sm md:grid-cols-[0.8fr_1.2fr]">
                <div>
                    <div className="text-sm font-bold uppercase tracking-[0.24em] text-indigo-300">How the AI advisor works</div>
                    <h2 className="mt-4 text-3xl font-bold tracking-tight">3 quick steps to your safe car budget</h2>
                </div>
                <div className="space-y-4">
                    {[
                        "Enter income, savings, and monthly obligations.",
                        "Simulated AI calculates affordability score and stress scenarios.",
                        "Explore nearby dealerships and actionable next steps.",
                    ].map((text, index) => (
                        <div key={text} className="rounded-[1.5rem] border border-slate-700 bg-slate-900/60 p-5">
                            <div className="text-sm text-indigo-300">Step {index + 1}</div>
                            <div className="mt-1 text-2xl font-medium">{text}</div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="flex flex-col items-start justify-between gap-4 rounded-[2rem] bg-white p-7 shadow-sm ring-1 ring-indigo-200 md:flex-row md:items-center">
                <div>
                    <h3 className="text-4xl font-bold tracking-tight text-slate-900">Ready to test your car affordability?</h3>
                    <p className="mt-2 text-lg text-slate-600">Start now and get a recommendation you can trust in under 2 minutes.</p>
                </div>
                <button
                    onClick={() => setCurrentPage("input")}
                    className="rounded-full bg-indigo-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-700"
                >
                    Start Affordability Check
                </button>
            </section>
        </div>
    );
}

function InputPage({ form, setForm, setCurrentPage, analysis }) {
    const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

    return (
        <div className="grid gap-8 md:grid-cols-[1.2fr_0.8fr]">
            <section>
                <SectionLabel>Affordability Inputs</SectionLabel>
                <h1 className="mt-4 max-w-2xl text-5xl font-black leading-tight tracking-tight text-slate-900 md:text-6xl">
                    Tell us about your finances.
                </h1>
                <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
                    We simulate AI affordability with realistic assumptions on ownership cost. Your inputs are saved in your browser.
                </p>

                <div className="mt-8 rounded-[2rem] bg-white p-7 shadow-sm ring-1 ring-slate-200">
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Financial Profile Form</h2>
                    <div className="mt-6 grid gap-5 md:grid-cols-2">
                        {[
                            ["Monthly salary (RM)", "monthlySalary", "number"],
                            ["Current savings (RM)", "currentSavings", "number"],
                            ["Monthly living expenses (RM)", "monthlyExpenses", "number"],
                            ["Monthly financial commitments (RM)", "monthlyCommitments", "number"],
                            ["Desired car price (optional)", "desiredCarPrice", "number"],
                        ].map(([label, key, type]) => (
                            <label key={key} className="block">
                                <span className="mb-2 block text-sm font-medium text-slate-600">{label}</span>
                                <input
                                    type={type}
                                    value={form[key]}
                                    onChange={(e) => updateField(key, e.target.value)}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                />
                            </label>
                        ))}

                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-slate-600">Preferred car brand (optional)</span>
                            <select
                                value={form.preferredBrand}
                                onChange={(e) => updateField("preferredBrand", e.target.value)}
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                            >
                                {BRANDS.map((brand) => (
                                    <option key={brand} value={brand}>
                                        {brand}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <button
                        onClick={() => setCurrentPage("analysis")}
                        className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-indigo-600 px-6 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-700"
                    >
                        Analyze My Financial Situation <ArrowRight className="h-5 w-5" />
                    </button>
                </div>
            </section>

            <aside className="space-y-6">
                <div className="rounded-[2rem] bg-slate-950 p-6 text-white shadow-sm">
                    <div className="flex items-center gap-3 text-3xl font-bold tracking-tight">
                        <ClipboardList className="h-6 w-6 text-indigo-300" /> Live Budget Estimator
                    </div>
                    <div className="mt-6 rounded-[1.5rem] border border-slate-800 bg-slate-900 p-5">
                        <div className="text-sm text-slate-400">Estimated disposable income</div>
                        <div className="mt-2 text-4xl font-bold">{formatRM(analysis.disposableIncome)}</div>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-4">
                        <div className="rounded-[1.5rem] border border-emerald-900 bg-emerald-950/50 p-5">
                            <div className="text-sm text-emerald-300">Conservative monthly car cost</div>
                            <div className="mt-2 text-3xl font-bold">{formatRM(analysis.conservativeMonthlyCarCost)}</div>
                        </div>
                        <div className="rounded-[1.5rem] border border-amber-900 bg-amber-950/30 p-5">
                            <div className="text-sm text-amber-300">Stretch monthly car cost</div>
                            <div className="mt-2 text-3xl font-bold">{formatRM(analysis.stretchMonthlyCarCost)}</div>
                        </div>
                    </div>
                    <div className="mt-4 rounded-[1.5rem] bg-slate-800 p-4 text-sm leading-6 text-slate-300">
                        This is a live estimate. Your final dashboard includes fuel, insurance, maintenance, and risk simulation.
                    </div>
                </div>

                <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
                    <SectionLabel>Browser-only storage enabled</SectionLabel>
                    <p className="mt-4 text-base leading-7 text-slate-600">
                        No backend is used. Your data is saved in localStorage and stays on your device.
                    </p>
                </div>
            </aside>
        </div>
    );
}

function AnalysisPage({ analysis, form, setCurrentPage }) {
    const chartMax = Math.max(analysis.scenarioA.monthly, analysis.scenarioB.monthly, analysis.recommendedMonthlyHigh, 1);
    const chartBars = [
        { label: "Scenario A", value: analysis.scenarioA.monthly, color: "bg-indigo-600" },
        { label: "Scenario B", value: analysis.scenarioB.monthly, color: "bg-emerald-500" },
    ];

    return (
        <div className="space-y-8">
            <section>
                <h1 className="text-5xl font-black leading-tight tracking-tight text-slate-900 md:text-6xl">Your Affordability Dashboard</h1>
                <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
                    Simulated AI results based on your current financial commitments and ownership costs in Malaysia.
                </p>
            </section>

            <section className="grid gap-6 md:grid-cols-3">
                {[
                    ["Financial Health Score", `${analysis.financialHealthScore}/100`, `${analysis.financialHealthScore}%`],
                    ["Safe Car Budget", `${formatRM(analysis.safeCarBudgetLow)} - ${formatRM(analysis.safeCarBudgetHigh)}`, null],
                    ["Recommended Monthly Car Cost", `${formatRM(analysis.recommendedMonthlyLow)} - ${formatRM(analysis.recommendedMonthlyHigh)}`, null],
                ].map(([title, value, progress]) => (
                    <div key={title} className="rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
                        <div className="text-2xl font-bold tracking-tight text-slate-900">{title}</div>
                        <div className="mt-4 text-5xl font-black tracking-tight text-slate-900">{value}</div>
                        {progress ? (
                            <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-200">
                                <div className="h-full rounded-full bg-indigo-600" style={{ width: progress }} />
                            </div>
                        ) : null}
                    </div>
                ))}
            </section>

            <section className="grid gap-6 md:grid-cols-[1.25fr_0.75fr]">
                <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
                    <div className="text-3xl font-bold tracking-tight text-slate-900">Monthly Stress Simulation</div>
                    <div className="mt-6 flex h-80 items-end gap-8 rounded-[1.5rem] border border-dashed border-slate-200 px-6 py-8">
                        {chartBars.map((bar) => (
                            <div key={bar.label} className="flex flex-1 flex-col items-center gap-3">
                                <div className="text-sm font-medium text-slate-500">{formatRM(bar.value)}</div>
                                <div className="flex h-56 w-full items-end rounded-2xl bg-slate-50 p-2">
                                    <div
                                        className={`w-full rounded-2xl ${bar.color} transition-all duration-500`}
                                        style={{ height: `${(bar.value / chartMax) * 100}%` }}
                                    />
                                </div>
                                <div className="text-sm font-medium text-slate-600">{bar.label}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
                    <div className="text-3xl font-bold tracking-tight text-slate-900">Scenario Comparison</div>
                    <div className="mt-6 space-y-4">
                        {[analysis.scenarioA, analysis.scenarioB].map((scenario, idx) => (
                            <div
                                key={scenario.label}
                                className={`rounded-[1.5rem] border p-5 ${
                                    idx === 0 ? "border-rose-200 bg-rose-50" : "border-emerald-200 bg-emerald-50"
                                }`}
                            >
                                <div className={`text-sm ${idx === 0 ? "text-rose-500" : "text-emerald-600"}`}>{scenario.label}</div>
                                <div className="mt-2 text-4xl font-black tracking-tight text-slate-900">{formatRM(scenario.monthly)} / month</div>
                                <div className="mt-3 inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-700">
                                    Financial stress: {scenario.stress}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="grid gap-6 md:grid-cols-3">
                {analysis.recommendedCars.map((car) => (
                    <div key={car.name} className="rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
                        <div className="text-sm text-indigo-600">{car.type}</div>
                        <div className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{car.name}</div>
                        <div className="mt-3 text-2xl font-semibold text-slate-700">{formatRM(car.price)}</div>
                    </div>
                ))}
            </section>

            <section className="flex flex-wrap gap-4">
                <button
                    onClick={() => setCurrentPage("dealerships")}
                    className="rounded-full bg-indigo-600 px-7 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-700"
                >
                    Explore Nearby Dealerships
                </button>
                <button
                    onClick={() => setCurrentPage("summary")}
                    className="rounded-full border border-slate-300 bg-white px-7 py-4 text-base font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                >
                    View Summary Recommendation
                </button>
            </section>

            <div className="rounded-[1.5rem] bg-white px-5 py-4 text-slate-600 shadow-sm ring-1 ring-slate-200">
                <span className="mr-3 text-amber-500">⚠</span>
                You currently keep {formatRM(analysis.disposableIncome)} disposable monthly income after essentials. Staying near {formatRM(
                Math.min(analysis.safeCarBudgetHigh, 30000)
            )} keeps your affordability healthier.
            </div>
        </div>
    );
}

function DealershipPage({ analysis, setCurrentPage }) {
    const mapUrl = analysis.recommendedDealers[0]?.mapUrl || DEALERS[0].mapUrl;

    return (
        <div className="space-y-8">
            <section>
                <SectionLabel>Dealership Locator</SectionLabel>
                <h1 className="mt-4 text-5xl font-black tracking-tight text-slate-900 md:text-6xl">
                    Nearby showrooms within your safe range
                </h1>
                <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
                    Recommended affordability range: {formatRM(analysis.safeCarBudgetLow)} - {formatRM(analysis.safeCarBudgetHigh)}. Visit locations and compare vehicles that fit your plan.
                </p>
            </section>

            <section className="overflow-hidden rounded-[2rem] bg-white p-4 shadow-sm ring-1 ring-slate-200">
                <iframe
                    title="Dealership Map"
                    src={mapUrl}
                    className="h-[360px] w-full rounded-[1.5rem] border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                />
            </section>

            <section className="grid gap-6 md:grid-cols-3">
                {analysis.recommendedDealers.map((dealer) => (
                    <div key={dealer.name} className="rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
                        <div className="text-3xl font-bold tracking-tight text-slate-900">{dealer.name}</div>
                        <div className="mt-4 flex items-center gap-5 text-slate-600">
                            <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-indigo-500" /> {dealer.distance}</div>
                            <div className="flex items-center gap-2"><Star className="h-4 w-4 text-amber-500" /> {dealer.rating}</div>
                        </div>
                        <a
                            href={dealer.locationUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-900"
                        >
                            <MapPin className="h-4 w-4" /> View Location
                        </a>
                    </div>
                ))}
            </section>

            <section className="flex flex-wrap gap-4">
                <button
                    onClick={() => setCurrentPage("summary")}
                    className="rounded-full bg-indigo-600 px-7 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-700"
                >
                    Continue to Recommendation Summary
                </button>
                <button
                    onClick={() => setCurrentPage("analysis")}
                    className="rounded-full border border-slate-300 bg-white px-7 py-4 text-base font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                >
                    Back to Analysis
                </button>
            </section>
        </div>
    );
}

function SummaryPage({ analysis, form, setCurrentPage }) {
    return (
        <div className="space-y-8">
            <section>
                <SectionLabel tone="green">Final Recommendation</SectionLabel>
                <h1 className="mt-4 text-5xl font-black tracking-tight text-slate-900 md:text-6xl">Your Smart Car Purchase Summary</h1>
                <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">{analysis.recommendationText}</p>
            </section>

            <section className="grid gap-6 md:grid-cols-[1.25fr_0.75fr]">
                <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
                    <div className="text-3xl font-bold tracking-tight text-slate-900">Recommendation Snapshot</div>
                    <div className="mt-6 rounded-[1.5rem] bg-indigo-50 p-5">
                        <div className="text-sm text-indigo-600">Safe car budget</div>
                        <div className="mt-1 text-4xl font-black tracking-tight text-slate-900">
                            {formatRM(analysis.safeCarBudgetLow)} - {formatRM(analysis.safeCarBudgetHigh)}
                        </div>
                    </div>
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                        <div className="rounded-[1.5rem] border border-slate-200 p-5">
                            <div className="text-sm text-slate-500">Recommended monthly car cost</div>
                            <div className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                                {formatRM(analysis.recommendedMonthlyLow)} - {formatRM(analysis.recommendedMonthlyHigh)}
                            </div>
                        </div>
                        <div className="rounded-[1.5rem] border border-slate-200 p-5">
                            <div className="text-sm text-slate-500">Financial health score</div>
                            <div className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{analysis.financialHealthScore}/100</div>
                        </div>
                    </div>

                    <div className="mt-6">
                        <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Next Steps</div>
                        <div className="mt-4 space-y-3">
                            {[
                                "Visit nearby dealerships",
                                "Compare recommended models",
                                "Plan your savings and emergency buffer",
                            ].map((item) => (
                                <div key={item} className="flex items-center gap-3 rounded-[1.25rem] bg-slate-50 px-4 py-4 text-slate-700">
                                    <CheckCircle2 className="h-5 w-5 text-emerald-500" /> {item}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
                    <div className="text-3xl font-bold tracking-tight text-slate-900">Your Financial Profile</div>
                    <div className="mt-6 space-y-4">
                        {[
                            ["Monthly salary", form.monthlySalary, Landmark],
                            ["Current savings", form.currentSavings, Wallet],
                            ["Monthly commitments", form.monthlyCommitments, CircleDollarSign],
                            ["Desired car target", form.desiredCarPrice || "Not set", Car],
                        ].map(([label, value, Icon]) => (
                            <div key={label} className="rounded-[1.5rem] bg-slate-50 p-5">
                                <div className="flex items-center gap-2 text-sm text-slate-500"><Icon className="h-4 w-4 text-indigo-500" /> {label}</div>
                                <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                                    {typeof value === "string" && value !== "Not set" ? formatRM(value) : value === "Not set" ? value : formatRM(value)}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="flex flex-wrap gap-4">
                <button
                    onClick={() => setCurrentPage("dealerships")}
                    className="rounded-full bg-indigo-600 px-7 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-700"
                >
                    Back to Dealership Locator
                </button>
                <button
                    onClick={() => setCurrentPage("input")}
                    className="rounded-full border border-slate-300 bg-white px-7 py-4 text-base font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                >
                    Re-run Affordability Analysis
                </button>
            </section>
        </div>
    );
}

export default function App() {
    const stored = useMemo(() => loadStored(), []);
    const [currentPage, setCurrentPage] = useState(stored?.currentPage || "home");
    const [form, setForm] = useState(stored?.form || baseForm);

    const analysis = useMemo(() => calculateAnalysis(form), [form]);

    useEffect(() => {
        saveStored({ currentPage, form });
    }, [currentPage, form]);

    const handleReset = () => {
        setForm(baseForm);
        setCurrentPage("home");
        try {
            localStorage.removeItem("car-advisor-prototype");
        } catch {}
    };

    return (
        <Shell currentPage={currentPage} setCurrentPage={setCurrentPage} onReset={handleReset}>
            {currentPage === "home" && <LandingPage setCurrentPage={setCurrentPage} />}
            {currentPage === "input" && (
                <InputPage form={form} setForm={setForm} setCurrentPage={setCurrentPage} analysis={analysis} />
            )}
            {currentPage === "analysis" && (
                <AnalysisPage analysis={analysis} form={form} setCurrentPage={setCurrentPage} />
            )}
            {currentPage === "dealerships" && (
                <DealershipPage analysis={analysis} setCurrentPage={setCurrentPage} />
            )}
            {currentPage === "summary" && (
                <SummaryPage analysis={analysis} form={form} setCurrentPage={setCurrentPage} />
            )}
        </Shell>
    );
}
