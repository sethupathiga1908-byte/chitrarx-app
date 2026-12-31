{/* Top Greeting Header */}
        <div className="bento-card p-6 bg-indigoBg text-white border-none flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <Link to="/" className="inline-flex items-center gap-1 text-xs font-bold text-indigo-200 hover:text-white">
              ← Back to Login
            </Link>
            <p className="text-indigo-200 text-xs font-semibold pt-1">Good Morning!</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold">Hello, {userName}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/scan" className="btn-emerald !min-h-[42px] text-sm">
              <QrCode size={16} /> Scan QR
            </Link>
            <Link to="/meds" className="btn-soft !min-h-[42px] text-sm bg-white/10 text-white border-white/20 hover:bg-white/20">
              <Plus size={16} /> Add Med
            </Link>
          </div>
        </div>