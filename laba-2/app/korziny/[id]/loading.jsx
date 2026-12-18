export default function ZagruzkaKorziny() {
  return (
    <div className="container py-4">
      <div className="placeholder-glow mb-4">
        <span className="placeholder col-3 mb-2" style={{ display: 'block' }}></span>
        <span className="placeholder col-5" style={{ height: 36 }}></span>
      </div>

      <div className="row g-3 mb-4">
        {[1, 2, 3].map((nomer) => (
          <div className="col-md-4" key={nomer}>
            <div className="card shadow-sm">
              <div className="card-body placeholder-glow">
                <span className="placeholder col-5 mb-2"></span>
                <span className="placeholder col-3"></span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card shadow-sm">
        <div className="card-body placeholder-glow">
          <span className="placeholder col-4 mb-3"></span>
          <span className="placeholder col-12 mb-2"></span>
          <span className="placeholder col-12 mb-2"></span>
          <span className="placeholder col-10"></span>
        </div>
      </div>
    </div>
  )
}
