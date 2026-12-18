export default function ZagruzkaRedaktirovaniya() {
  return (
    <div className="container py-4">
      <div className="placeholder-glow mb-4">
        <span className="placeholder col-5"></span>
      </div>

      <div className="card shadow-sm">
        <div className="card-header bg-white py-3 placeholder-glow">
          <span className="placeholder col-4"></span>
        </div>
        <div className="card-body placeholder-glow">
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <span className="placeholder col-12 mb-2"></span>
              <span className="placeholder col-12" style={{ height: 38 }}></span>
            </div>
            <div className="col-md-8">
              <span className="placeholder col-12 mb-2"></span>
              <span className="placeholder col-12" style={{ height: 38 }}></span>
            </div>
          </div>
          <span className="placeholder col-12 mb-2"></span>
          <span className="placeholder col-12 mb-2"></span>
          <span className="placeholder col-8"></span>
        </div>
      </div>
    </div>
  )
}
