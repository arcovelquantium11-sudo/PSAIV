import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Lock, Activity, Hexagon } from 'lucide-react';

const Home: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8 animate-fade-in-up">
      <div className="relative">
        <div className="absolute inset-0 bg-primary blur-3xl opacity-20 rounded-full w-32 h-32 mx-auto"></div>
        <Hexagon className="w-24 h-24 text-primary relative z-10" strokeWidth={1.5} />
      </div>
      
      <div className="space-y-4 max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
          Personal Sovereign <span className="text-primary">AI Vault</span>
        </h1>
        <p className="text-lg text-textMuted leading-relaxed">
          A sovereign, encrypted, identity-bound AI state layer. 
          It logs, stores, retrieves, exports, and permissions your AI interaction 
          state across tools — with cryptographic auditability.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-3xl mt-8">
        {[
          { icon: Lock, title: "Encrypted", desc: "Your data is encrypted at rest using envelope encryption." },
          { icon: Activity, title: "Auditable", desc: "Tamper-evident hash chain ensures history integrity." },
          { icon: Shield, title: "Sovereign", desc: "You own the keys. Export or erase your data anytime." },
        ].map((feat, i) => (
          <div key={i} className="p-6 bg-surface border border-border rounded-xl hover:border-primary/30 transition-colors">
            <feat.icon className="w-8 h-8 text-primary mb-4 mx-auto" />
            <h3 className="text-lg font-semibold mb-2">{feat.title}</h3>
            <p className="text-sm text-textMuted">{feat.desc}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-4 mt-8">
        <Link
          to="/login"
          className="px-8 py-3 bg-primary hover:bg-primaryHover text-white rounded-lg font-medium transition-all shadow-lg shadow-primary/20"
        >
          Get Started
        </Link>
        <Link
          to="/dashboard"
          className="px-8 py-3 bg-surface hover:bg-border text-text border border-border rounded-lg font-medium transition-all"
        >
          Dashboard
        </Link>
      </div>
    </div>
  );
};

export default Home;