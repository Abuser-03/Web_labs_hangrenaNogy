export default function ZagruzkaSpiska() {
  return (
    <div className="container py-4">
      <div className="placeholder-glow mb-4">
        <span
          className="placeholder col-4 mb-2"
          style={{ height: 36, display: 'block' }}
        ></span>
        <span className="placeholder col-6"></span>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body placeholder-glow">
          <span className="placeholder col-3"></span>
        </div>
      </div>

      <div className="row g-3">
        {[1, 2, 3, 4, 5, 6].map((nomer) => (
          <div className="col-md-6 col-xl-4" key={nomer}>
            <div className="card h-100 shadow-sm">
              <div className="card-body placeholder-glow">
                <span className="placeholder col-6 mb-3"></span>
                <span className="placeholder col-12 mb-2"></span>
                <span className="placeholder col-10 mb-2"></span>
                <span className="placeholder col-8"></span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
