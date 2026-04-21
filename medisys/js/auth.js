// ===================================================
// MediSys – auth.js  (autenticación + datos base)
// ===================================================

const USERS = {
  medicos: [
    { usuario: 'dr.brayan', password: '1234', nombre: 'Dr. Brayan Rosero', especialidad: 'Médico General Cirujano', id: 'M001' }
  ],
  pacientes: [
    { usuario: 'orlando',  password: '1234', nombre: 'Orlando Rosero',  cedula: '1712345678', id: 'P001' },
    { usuario: 'rocio',    password: '1234', nombre: 'Rocío Malquín',    cedula: '1787654321', id: 'P002' }
  ]
};

function login(usuario, password, rol) {
  const lista = rol === 'medico' ? USERS.medicos : USERS.pacientes;
  const user = lista.find(u => u.usuario === usuario && u.password === password);
  if (user) {
    sessionStorage.setItem('medisys_user', JSON.stringify({ ...user, rol }));
    return { ok: true };
  }
  return { ok: false, msg: 'Usuario o contraseña incorrectos.' };
}

function getSession() {
  const s = sessionStorage.getItem('medisys_user');
  return s ? JSON.parse(s) : null;
}

function requireAuth(rolRequerido) {
  const s = getSession();
  if (!s) { window.location.href = '../index.html'; return null; }
  if (rolRequerido && s.rol !== rolRequerido) { window.location.href = '../index.html'; return null; }
  return s;
}

function logout() {
  sessionStorage.removeItem('medisys_user');
  window.location.href = '../index.html';
}

// ─── LocalStorage helpers ────────────────────────
function getData(key) {
  const d = localStorage.getItem('medisys_' + key);
  return d ? JSON.parse(d) : [];
}
function setData(key, val) {
  localStorage.setItem('medisys_' + key, JSON.stringify(val));
}
function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

// ─── Pacientes ───────────────────────────────────
function getPacientes() { return getData('pacientes'); }
function savePaciente(p) {
  const list = getPacientes();
  const idx = list.findIndex(x => x.id === p.id);
  if (idx >= 0) list[idx] = p; else list.push(p);
  setData('pacientes', list);
}
function deletePaciente(id) {
  setData('pacientes', getPacientes().filter(p => p.id !== id));
}
function getPacienteById(id) { return getPacientes().find(p => p.id === id); }

// ─── Historias clínicas ──────────────────────────
function getHistorias() { return getData('historias'); }
function saveHistoria(h) {
  const list = getHistorias();
  const idx = list.findIndex(x => x.id === h.id);
  if (idx >= 0) list[idx] = h; else list.push(h);
  setData('historias', list);
}
function getHistoriaPorPaciente(pacId) { return getHistorias().find(h => h.pacienteId === pacId); }

// ─── Consultas ───────────────────────────────────
function getConsultas() { return getData('consultas'); }
function saveConsulta(c) {
  const list = getConsultas();
  const idx = list.findIndex(x => x.id === c.id);
  if (idx >= 0) list[idx] = c; else list.push(c);
  setData('consultas', list);
}
function getConsultasPorPaciente(pacId) {
  return getConsultas().filter(c => c.pacienteId === pacId).sort((a,b) => b.fecha.localeCompare(a.fecha));
}

// ─── Citas ───────────────────────────────────────
function getCitas() { return getData('citas'); }
function saveCita(c) {
  const list = getCitas();
  const idx = list.findIndex(x => x.id === c.id);
  if (idx >= 0) list[idx] = c; else list.push(c);
  setData('citas', list);
}
function deleteCita(id) {
  setData('citas', getCitas().filter(c => c.id !== id));
}
function getCitasPorPaciente(pacId) {
  return getCitas().filter(c => c.pacienteId === pacId).sort((a,b) => a.fecha.localeCompare(b.fecha));
}

// ─── Datos demo ──────────────────────────────────
function initDemoData() {
  if (getPacientes().length > 0) return;

  const pacientes = [
    { id: 'P001', cedula: '1712345678', nombre: 'Orlando Rosero', fechaNac: '1964-03-15', sexo: 'Masculino', telefono: '0991234567', email: 'orlando@email.com', tipoSangre: 'O+', alergias: 'Ninguna conocida', ocupacion: 'Chofer profesional', fechaRegistro: '2025-01-10' },
    { id: 'P002', cedula: '1787654321', nombre: 'Rocío Malquín',  fechaNac: '1968-07-22', sexo: 'Femenino',  telefono: '0997654321', email: 'rocio@email.com',  tipoSangre: 'A+', alergias: 'Penicilina',      ocupacion: 'Ama de casa',       fechaRegistro: '2025-01-10' },
    { id: 'P003', cedula: '1756781234', nombre: 'Carlos Mendoza', fechaNac: '1980-11-05', sexo: 'Masculino', telefono: '0981111222', email: '',                tipoSangre: 'B+', alergias: 'Ninguna conocida', ocupacion: 'Empleado público',  fechaRegistro: '2025-02-14' },
  ];
  pacientes.forEach(p => savePaciente(p));

  const historias = [
    { id: 'H001', pacienteId: 'P001', antecedentesPersonales: 'Hipertensión controlada desde 2019.', antecedentesFamiliares: 'Padre con diabetes tipo 2.', enfermedadesCronicas: 'Hipertensión arterial', cirugiasPrevias: 'Ninguna', medicamentosActuales: 'Losartán 50mg diario', vacunas: 'Influenza 2024', fechaCreacion: '2025-01-10', ultimaActualizacion: '2025-03-20' },
    { id: 'H002', pacienteId: 'P002', antecedentesPersonales: 'Gastritis crónica diagnosticada en 2021.', antecedentesFamiliares: 'Madre con hipertensión.', enfermedadesCronicas: 'Gastritis', cirugiasPrevias: 'Apendicectomía 2005', medicamentosActuales: 'Omeprazol 20mg', vacunas: 'COVID-19 completa', fechaCreacion: '2025-01-10', ultimaActualizacion: '2025-04-01' },
    { id: 'H003', pacienteId: 'P003', antecedentesPersonales: 'Sin antecedentes relevantes.', antecedentesFamiliares: 'Sin antecedentes relevantes.', enfermedadesCronicas: 'Ninguna', cirugiasPrevias: 'Ninguna', medicamentosActuales: 'Ninguno', vacunas: 'Esquema completo', fechaCreacion: '2025-02-14', ultimaActualizacion: '2025-02-14' },
  ];
  historias.forEach(h => saveHistoria(h));

  const consultas = [
    { id: 'C001', pacienteId: 'P001', fecha: '2025-03-20', motivo: 'Control de presión arterial', diagnostico: 'Hipertensión arterial controlada', tratamiento: 'Continuar con Losartán 50mg. Dieta baja en sodio.', medicamentos: 'Losartán 50mg – 1 vez al día', observaciones: 'Presión 130/85. Paciente estable.', medicoNombre: 'Dr. Brayan Rosero' },
    { id: 'C002', pacienteId: 'P002', fecha: '2025-04-01', motivo: 'Dolor abdominal recurrente', diagnostico: 'Gastritis crónica en fase activa', tratamiento: 'Reposo gástrico, dieta blanda por 7 días.', medicamentos: 'Omeprazol 20mg – en ayunas por 14 días\nSucralfato 1g – 3 veces al día antes de comidas', observaciones: 'Control en 2 semanas.', medicoNombre: 'Dr. Brayan Rosero' },
    { id: 'C003', pacienteId: 'P001', fecha: '2025-01-15', motivo: 'Dolor de cabeza persistente', diagnostico: 'Cefalea tensional secundaria a HTA', tratamiento: 'Ajuste de medicación antihipertensiva.', medicamentos: 'Losartán 50mg – continuar', observaciones: 'Se recomienda monitoreo diario de presión en casa.', medicoNombre: 'Dr. Brayan Rosero' },
  ];
  consultas.forEach(c => saveConsulta(c));

  const hoy = new Date();
  const f1 = new Date(hoy); f1.setDate(hoy.getDate() + 5);
  const f2 = new Date(hoy); f2.setDate(hoy.getDate() + 12);
  const f3 = new Date(hoy); f3.setDate(hoy.getDate() + 3);
  const citas = [
    { id: 'CT001', pacienteId: 'P001', fecha: f1.toISOString().split('T')[0], hora: '09:00', motivo: 'Control de presión arterial', estado: 'Programada', medicoNombre: 'Dr. Brayan Rosero' },
    { id: 'CT002', pacienteId: 'P002', fecha: f2.toISOString().split('T')[0], hora: '10:30', motivo: 'Control de gastritis', estado: 'Programada', medicoNombre: 'Dr. Brayan Rosero' },
    { id: 'CT003', pacienteId: 'P003', fecha: f3.toISOString().split('T')[0], hora: '11:00', motivo: 'Consulta general', estado: 'Programada', medicoNombre: 'Dr. Brayan Rosero' },
  ];
  citas.forEach(c => saveCita(c));
}

// Inicializar siempre que se cargue este script
initDemoData();
