import React from 'react';
import { 
  TrendingUp, 
  Users, 
  Clock, 
  AlertTriangle,
  ArrowRight,
  MoreHorizontal
} from 'lucide-react';

const StatCard = ({ title, value, change, trend, icon: Icon, color }: any) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 group">
    <div className="flex items-start justify-between mb-4">
      <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
        <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
      </div>
      <button className="text-slate-400 hover:text-slate-600">
        <MoreHorizontal size={20} />
      </button>
    </div>
    <div>
      <h3 className="text-sm font-medium text-slate-500 mb-1">{title}</h3>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold text-slate-900">{value}</span>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${trend === 'up' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
          {change}
        </span>
      </div>
    </div>
  </div>
);

const ActivityItem = ({ title, time, user, type }: any) => (
  <div className="flex items-center gap-4 py-3 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors rounded-lg px-2 -mx-2">
    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs">
      {user.split(' ').map((n:string) => n[0]).join('')}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-slate-900">{title}</p>
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <span>{user}</span>
        <span>•</span>
        <span>{time}</span>
      </div>
    </div>
    <div className={`text-xs px-2 py-1 rounded border ${
      type === 'alert' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
      type === 'success' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
      'bg-slate-50 text-slate-600 border-slate-100'
    }`}>
      {type === 'alert' ? 'Alert' : type === 'success' ? 'Done' : 'Info'}
    </div>
  </div>
);

export default function Dashboard() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1E88E5] to-[#1565C0] p-8 md:p-12 text-white shadow-xl shadow-blue-900/20">
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-3xl md:text-5xl font-bold mb-4 tracking-tight">
            Welcome back, Dr. Doe
          </h1>
          <p className="text-blue-100 text-lg mb-8 leading-relaxed max-w-xl">
            Lab operations are running at 94% efficiency today. You have 3 pending protocols to review and 2 equipment maintenance alerts.
          </p>
          <div className="flex flex-wrap gap-4">
            <button className="bg-white text-blue-600 px-6 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-colors shadow-lg shadow-black/5 flex items-center gap-2">
              Create Experiment
              <ArrowRight size={18} />
            </button>
            <button className="bg-blue-700/50 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700/70 backdrop-blur-sm transition-colors border border-white/10">
              View Schedule
            </button>
          </div>
        </div>
        {/* Decorative Circles */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-20 w-64 h-64 bg-indigo-500/20 rounded-full blur-2xl"></div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Active Experiments" 
          value="12" 
          change="+2" 
          trend="up"
          icon={TrendingUp}
          color="bg-blue-500 text-blue-500"
        />
        <StatCard 
          title="Lab Utilization" 
          value="84%" 
          change="+5%" 
          trend="up"
          icon={Users}
          color="bg-emerald-500 text-emerald-500"
        />
        <StatCard 
          title="Equipment Issues" 
          value="3" 
          change="-1" 
          trend="down" // Good thing
          icon={AlertTriangle}
          color="bg-amber-500 text-amber-500"
        />
        <StatCard 
          title="Avg. Completion" 
          value="4.2d" 
          change="-0.5d" 
          trend="up" // Faster is better? or up trend
          icon={Clock}
          color="bg-indigo-500 text-indigo-500"
        />
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity Feed */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
            <button className="text-sm text-blue-600 font-medium hover:text-blue-700">View All</button>
          </div>
          <div className="space-y-1">
            <ActivityItem 
              title="Centrifuge C-200 completed spin cycle"
              time="2 mins ago"
              user="System"
              type="success"
            />
            <ActivityItem 
              title="New protocol 'RNA Extraction v2' created"
              time="1 hour ago"
              user="Sarah Jenkins"
              type="info"
            />
            <ActivityItem 
              title="Microscope M-1 maintenance due"
              time="3 hours ago"
              user="System"
              type="alert"
            />
            <ActivityItem 
              title="Experiment #402 data uploaded"
              time="5 hours ago"
              user="Mike Ross"
              type="success"
            />
             <ActivityItem 
              title="Reagent inventory low: Ethanol 95%"
              time="Yesterday"
              user="Lab Admin"
              type="alert"
            />
          </div>
        </div>

        {/* Quick Actions / Mini Calendar */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col">
          <h2 className="text-lg font-bold text-slate-900 mb-6">Equipment Status</h2>
          <div className="space-y-4 flex-1">
            {[
              { name: 'Electron Microscope', status: 'Available', color: 'bg-emerald-500' },
              { name: 'PCR Machine A', status: 'In Use (2h left)', color: 'bg-blue-500' },
              { name: 'Centrifuge X1', status: 'Maintenance', color: 'bg-amber-500' },
              { name: 'Spectrophotometer', status: 'Available', color: 'bg-emerald-500' },
            ].map((item) => (
              <div key={item.name} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${item.color}`}></div>
                  <span className="text-sm font-medium text-slate-700">{item.name}</span>
                </div>
                <span className="text-xs text-slate-500">{item.status}</span>
              </div>
            ))}
          </div>
          <button className="mt-6 w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors">
            View All Equipment
          </button>
        </div>
      </div>
    </div>
  );
}
