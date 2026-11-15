"use client";

import React from "react";
import Link from "next/link";
import { Profile } from "@/types/database.types";
import ProfilePhotoPrompt from "@/components/dashboard/ProfilePhotoPrompt";
import ChartTooltip from "@/components/dashboard/ChartTooltip";
import { 
  Users, 
  Briefcase, 
  Sparkles, 
  TrendingUp, 
  ShieldCheck, 
  ArrowRight,
  BarChart3,
  CheckCircle2
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

interface CategoryCount {
  category: string;
  count: number;
}

interface CampaignStatusCount {
  status: string;
  count: number;
}

interface AdminViewProps {
  profile: Profile;
  memberCount: number;
  businessCount: number;
  activeCampaignsCount: number;
  analyticsEvents: { event_type: "view" | "referral"; created_at: string }[];
  categoryStats: CategoryCount[];
  campaignStats: CampaignStatusCount[];
}

export default function AdminView({ 
  profile, 
  memberCount, 
  businessCount, 
  activeCampaignsCount,
  analyticsEvents,
  categoryStats,
  campaignStats
}: AdminViewProps) {

  const chartData = React.useMemo(() => {
    const dayMap: { [key: string]: { date: string; views: number; referrals: number } } = {};
    
    // Populate last 30 days
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateString = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const dateKey = d.toISOString().split("T")[0];
      dayMap[dateKey] = { date: dateString, views: 0, referrals: 0 };
    }
    
    // Accumulate events
    analyticsEvents.forEach((e) => {
      if (!e.created_at) return;
      const dateKey = e.created_at.split("T")[0];
      if (dayMap[dateKey]) {
        if (e.event_type === "view") {
          dayMap[dateKey].views += 1;
        } else if (e.event_type === "referral") {
          dayMap[dateKey].referrals += 1;
        }
      }
    });

    return Object.values(dayMap);
  }, [analyticsEvents]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
      case "active":
        return "bg-green-500";
      case "pending":
        return "bg-amber-500";
      case "paused":
        return "bg-slate-400";
      case "expired":
        return "bg-rose-500";
      case "rejected":
        return "bg-red-500";
      default:
        return "bg-purple-500";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Upper Navigation Header */}
      <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-50 text-red-600 text-xs font-bold rounded-full uppercase tracking-widest block w-fit">
            System Administrator
          </div>
          <h1 className="text-3xl font-black text-blue-950 tracking-tight leading-tight mt-2">
            NEXUS Admin Console
          </h1>
          <p className="text-slate-500 font-light text-base">
            System-wide statistics monitoring, role audits, region configurations, and search ad management.
          </p>
        </div>

        <div className="flex gap-3 shrink-0">
          <Link 
            href="/dashboard?view=owner"
            className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-blue-950 hover:bg-black text-white rounded-2xl font-bold transition-all shadow-lg hover:shadow-blue-950/20 text-xs active:scale-95 cursor-pointer"
          >
            <Briefcase className="w-4 h-4 text-red-500" />
            <span>View My Business Profile</span>
          </Link>
        </div>
      </div>

      {/* First-login Profile Photo Prompt */}
      <ProfilePhotoPrompt profile={profile} />

      {/* Directory Metrics Counters Grid (Clickable to audit lists) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
        <Link 
          href="/dashboard/users"
          className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex items-center justify-between group hover:border-slate-300 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 border border-blue-100 shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none">Registered Members</p>
              <p className="text-3xl font-black text-blue-950 mt-1.5 leading-none">{memberCount}</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
        </Link>

        <Link 
          href="/dashboard/businesses"
          className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex items-center justify-between group hover:border-slate-300 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 border border-red-100 shrink-0">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block leading-none">Listed Enterprises</p>
              <p className="text-3xl font-black text-blue-950 mt-1.5 leading-none">{businessCount}</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-red-600 group-hover:translate-x-1 transition-all" />
        </Link>

        <Link 
          href="/dashboard/campaigns"
          className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex items-center justify-between group hover:border-slate-300 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 border border-amber-100 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block leading-none">Active Boost Ads</p>
              <p className="text-3xl font-black text-blue-950 mt-1.5 leading-none">{activeCampaignsCount}</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-amber-500 group-hover:translate-x-1 transition-all" />
        </Link>
      </div>

      {/* Platform Traffic Overview Graph (Full width) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6">
        <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-black text-blue-950 uppercase tracking-tight flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-red-600" />
              <span>Platform Traffic Overview</span>
            </h3>
            <p className="text-xs text-slate-400 font-light mt-1">
              Timeline of total search views and member referrals across all listed enterprises over the last 30 days.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50/80 border border-blue-100 rounded-full text-blue-950">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-900 shadow-sm"></span>
              <span className="font-semibold text-slate-600">Views</span>
              <span className="font-mono font-black text-blue-950">({chartData.reduce((sum, d) => sum + d.views, 0)})</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50/80 border border-red-100 rounded-full text-red-950">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 shadow-sm"></span>
              <span className="font-semibold text-slate-600">Referrals</span>
              <span className="font-mono font-black text-red-700">({chartData.reduce((sum, d) => sum + d.referrals, 0)})</span>
            </div>
          </div>
        </div>

        <div className="relative h-[320px] w-full min-w-0 pt-2">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} initialDimension={{ width: 1, height: 320 }}>
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1e3a8a" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#1e3a8a" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorReferrals" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#dc2626" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#dc2626" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip 
                content={<ChartTooltip />} 
                cursor={{ stroke: "#94a3b8", strokeWidth: 1, strokeDasharray: "4 4" }} 
              />
              <Area 
                type="monotone" 
                dataKey="views" 
                stroke="#1e3a8a" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorViews)" 
                name="Page Views"
              />
              <Area 
                type="monotone" 
                dataKey="referrals" 
                stroke="#dc2626" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorReferrals)" 
                name="Referral Clicks"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Visual Analytics Chart View Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Category distribution bar list (2/3 width) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6">
          <h3 className="text-lg font-black text-blue-950 uppercase tracking-tight flex items-center gap-2 border-b border-slate-100 pb-3">
            <BarChart3 className="w-4 h-4 text-red-600" />
            <span>Category Density distribution</span>
          </h3>

          <div className="space-y-4 pt-2">
            {categoryStats.length === 0 ? (
              <p className="text-slate-400 text-xs italic">No listings recorded to calculate densities.</p>
            ) : (
              categoryStats.map((item) => {
                const maxCount = Math.max(...categoryStats.map(s => s.count)) || 1;
                const percentage = Math.round((item.count / maxCount) * 100);
                const totalPercent = Math.round((item.count / (businessCount || 1)) * 100);

                return (
                  <div key={item.category} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>{item.category}</span>
                      <span className="text-slate-400 font-light">{item.count} listing{item.count !== 1 ? "s" : ""} ({totalPercent}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div 
                        className="bg-blue-950 h-2.5 rounded-full transition-all duration-700 ease-out shadow-sm"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Ad campaign distribution chart list (1/3 width) */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-black text-blue-950 uppercase tracking-tight flex items-center gap-2 border-b border-slate-100 pb-3">
              <Sparkles className="w-4 h-4 text-red-600" />
              <span>Campaign Status Breakdown</span>
            </h3>

            <div className="space-y-4 pt-4">
              {campaignStats.length === 0 ? (
                <p className="text-slate-400 text-xs italic">No promotion campaigns running.</p>
              ) : (
                campaignStats.map((item) => {
                  const total = campaignStats.reduce((sum, s) => sum + s.count, 0) || 1;
                  const percent = Math.round((item.count / total) * 100);

                  return (
                    <div key={item.status} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-2xl hover:border-slate-200 transition-all">
                      <div className="flex items-center gap-3">
                        <span className={`w-3 h-3 rounded-full ${getStatusColor(item.status)}`}></span>
                        <span className="text-xs font-bold text-slate-700 capitalize">{item.status}</span>
                      </div>
                      <span className="text-xs font-black text-blue-950">
                        {item.count} <span className="text-[10px] text-slate-400 font-light ml-0.5">({percent}%)</span>
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center mt-6">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Total Promotion Requests</p>
            <p className="text-3xl font-black text-blue-950 mt-2 leading-none">
              {campaignStats.reduce((sum, item) => sum + item.count, 0)}
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
