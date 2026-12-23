export default function MovementLog({ movements = [] }) {
  return (
    <section className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '16px',
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="kpi-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </span>
          <h2 style={{ margin: 0 }}>Stock Movement Audit Log</h2>
        </div>
        <span className="badge ok">{movements.length} Entries</span>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Batch / SKU</th>
              <th>Delta</th>
              <th>Reason</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {movements.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                  No stock movements recorded yet. Adding a batch or recording IN/OUT will log here.
                </td>
              </tr>
            ) : (
              movements.map((mov) => {
                const isIn = mov.type === 'IN';
                const batchRef =
                  mov.batchId && typeof mov.batchId === 'object' ? mov.batchId : null;
                const batchLabel = batchRef
                  ? `${batchRef.sku || ''} · ${batchRef.name || ''}`.replace(/^ · | · $/g, '')
                  : mov.batchId || 'Batch';

                return (
                  <tr key={mov._id || mov.id}>
                    <td>
                      <span className={`badge ${isIn ? 'in' : 'out'}`}>{mov.type}</span>
                    </td>
                    <td><strong>{batchLabel}</strong></td>
                    <td>
                      <span style={{ color: isIn ? '#15803d' : '#b91c1c', fontWeight: 700 }}>
                        {isIn ? '+' : '-'}
                        {mov.quantityDelta}
                      </span>
                    </td>
                    <td>{mov.reason || '—'}</td>
                    <td>
                      {mov.createdAt
                        ? new Date(mov.createdAt).toLocaleString('en-IN')
                        : '—'}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
