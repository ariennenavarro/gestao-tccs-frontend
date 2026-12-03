import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { tccsApi } from '../api/client';
import Combobox from '../components/Combobox';
import FileDropzone, { validatePdf } from '../components/FileDropzone';
import Icon from '../components/Icon';
import TagInput from '../components/TagInput';
import { Field, Loading, PageHeader } from '../components/ui';
import { IDIOMAS, SEMESTRES, STATUS, TIPOS } from '../constants';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';

const EMPTY = {
  titulo: '',
  resumo: '',
  palavras_chave: [],
  tipo: '',
  idioma: 'PT',
  aluno: '',
  orientador: '',
  coorientador: '',
  presidente: '',
  primeiro_membro: '',
  segundo_membro: '',
  semestre_letivo_defesa: '',
  status: '0',
};

const RESUMO_MIN = 50;

function validate(values, file) {
  const errors = {};
  const required = ['titulo', 'resumo', 'tipo', 'idioma', 'aluno', 'orientador', 'presidente', 'primeiro_membro', 'segundo_membro'];
  required.forEach((k) => {
    if (!String(values[k]).trim()) errors[k] = 'Campo obrigatório.';
  });

  if (values.resumo.trim() && values.resumo.trim().length < RESUMO_MIN) {
    errors.resumo = `O resumo deve ter pelo menos ${RESUMO_MIN} caracteres.`;
  }
  if (values.palavras_chave.length === 0) errors.palavras_chave = 'Informe ao menos uma palavra-chave.';
  if (values.palavras_chave.join(', ').length > 255) errors.palavras_chave = 'As palavras-chave passam de 255 caracteres.';

  if (values.coorientador && values.coorientador === values.orientador) {
    errors.coorientador = 'O coorientador deve ser diferente do orientador.';
  }

  const banca = [
    ['presidente', values.presidente],
    ['primeiro_membro', values.primeiro_membro],
    ['segundo_membro', values.segundo_membro],
  ].filter(([, v]) => v);
  banca.forEach(([campo, v]) => {
    if (banca.filter(([, outro]) => outro === v).length > 1) errors[campo] = 'Um professor não pode ocupar duas vagas na banca.';
  });

  const fileError = validatePdf(file);
  if (fileError) errors.arquivo = fileError;

  return errors;
}

export default function TccFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const { alunos, professores, maps, reload } = useData();

  const [searchParams] = useSearchParams();
  const [values, setValues] = useState(() => ({ ...EMPTY, aluno: searchParams.get('aluno') || '' }));
  const [currentFile, setCurrentFile] = useState(null);
  const [removeCurrent, setRemoveCurrent] = useState(false);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [progress, setProgress] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    tccsApi
      .get(id)
      .then((tcc) => {
        setValues({
          ...EMPTY,
          ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, tcc[k] == null ? '' : String(tcc[k])])),
          palavras_chave: tcc.palavras_chave.split(',').map((p) => p.trim()).filter(Boolean),
        });
        setCurrentFile(tcc.arquivo);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (submitted) setErrors(validate(values, file));
  }, [values, file, submitted]);

  const alunoOptions = useMemo(
    () =>
      alunos.map((a) => ({
        value: String(a.id),
        label: a.nome,
        sub: `${a.matricula} · ${maps.cursos[a.curso]?.nome || ''}`,
      })),
    [alunos, maps]
  );

  const professorOptions = useMemo(
    () =>
      [...professores]
        .sort((a, b) => a.nome.localeCompare(b.nome))
        .map((p) => ({ value: String(p.id), label: p.nome, sub: maps.departamentos[p.departamento]?.nome })),
    [professores, maps]
  );

  const set = (key) => (value) => setValues((v) => ({ ...v, [key]: value }));

  const setOrientador = (value) =>
    setValues((v) => ({
      ...v,
      orientador: value,
      presidente: !v.presidente || v.presidente === v.orientador ? value : v.presidente,
    }));

  const handleFile = (f) => {
    const err = validatePdf(f);
    setErrors((e) => ({ ...e, arquivo: err || undefined }));
    if (!err) setFile(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate(values, file);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error('Corrija os campos destacados antes de salvar.');
      document.querySelector('.invalid, .field-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const formData = new FormData();
    Object.entries(values).forEach(([k, v]) => {
      formData.append(k, k === 'palavras_chave' ? v.join(', ') : v);
    });
    if (file) formData.append('arquivo', file);
    else if (removeCurrent) formData.append('arquivo', '');

    setSaving(true);
    setProgress(file ? 0 : null);
    try {
      const saved = await tccsApi.salvarComArquivo(id, formData, file ? setProgress : undefined);
      reload(['tccs']);
      toast.success(isEdit ? 'TCC atualizado com sucesso.' : 'TCC cadastrado com sucesso.');
      navigate(`/tccs/${saved.id}`);
    } catch (err) {
      if (err.data && typeof err.data === 'object') {
        setErrors(Object.fromEntries(Object.entries(err.data).map(([k, v]) => [k, [].concat(v).join(' ')])));
      }
      toast.error(err.message);
      setProgress(null);
      setSaving(false);
    }
  };

  if (loading) return <Loading text="Carregando TCC..." />;

  return (
    <>
      <Link to={isEdit ? `/tccs/${id}` : '/tccs'} className="back-link">
        <Icon name="back" size={16} /> Voltar
      </Link>
      <PageHeader
        title={isEdit ? 'Editar TCC' : 'Cadastrar TCC'}
        description="Campos marcados com * são obrigatórios."
      />

      <form className="card" onSubmit={handleSubmit} noValidate>
        <div className="form-section">
          <h2>Informações do trabalho</h2>
          <p>Dados que identificam o TCC no repositório.</p>
          <div className="form-grid">
            <Field label="Título" required error={errors.titulo} className="full">
              <input
                className={`input ${errors.titulo ? 'invalid' : ''}`}
                value={values.titulo}
                maxLength={255}
                onChange={(e) => set('titulo')(e.target.value)}
              />
            </Field>
            <Field
              label="Resumo"
              required
              error={errors.resumo}
              hint={`${values.resumo.trim().length} caracteres (mínimo ${RESUMO_MIN})`}
              className="full"
            >
              <textarea
                className={`textarea ${errors.resumo ? 'invalid' : ''}`}
                value={values.resumo}
                onChange={(e) => set('resumo')(e.target.value)}
              />
            </Field>
            <Field
              label="Palavras-chave"
              required
              error={errors.palavras_chave}
              hint="Pressione Enter ou vírgula para adicionar"
              className="full"
            >
              <TagInput tags={values.palavras_chave} onChange={set('palavras_chave')} />
            </Field>
            <Field label="Tipo" required error={errors.tipo}>
              <select className={`select ${errors.tipo ? 'invalid' : ''}`} value={values.tipo} onChange={(e) => set('tipo')(e.target.value)}>
                <option value="">Selecione...</option>
                {TIPOS.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Idioma" required error={errors.idioma}>
              <select className="select" value={values.idioma} onChange={(e) => set('idioma')(e.target.value)}>
                {IDIOMAS.map((i) => (
                  <option key={i.value} value={i.value}>{i.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Semestre letivo da defesa" error={errors.semestre_letivo_defesa}>
              <select className="select" value={values.semestre_letivo_defesa} onChange={(e) => set('semestre_letivo_defesa')(e.target.value)}>
                <option value="">Ainda não definido</option>
                {SEMESTRES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field label="Status" error={errors.status}>
              <select className="select" value={values.status} onChange={(e) => set('status')(e.target.value)}>
                {STATUS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </Field>
          </div>
        </div>

        <div className="form-section">
          <h2>Aluno e orientação</h2>
          <p>Digite parte do nome ou da matrícula para encontrar.</p>
          <div className="form-grid">
            <Field label="Aluno" required error={errors.aluno} className="full">
              <Combobox options={alunoOptions} value={values.aluno} onChange={set('aluno')} invalid={errors.aluno} placeholder="Buscar aluno..." />
            </Field>
            <Field label="Orientador" required error={errors.orientador}>
              <Combobox options={professorOptions} value={values.orientador} onChange={setOrientador} invalid={errors.orientador} placeholder="Buscar professor..." />
            </Field>
            <Field label="Coorientador" error={errors.coorientador} hint="Opcional">
              <Combobox options={professorOptions} value={values.coorientador} onChange={set('coorientador')} invalid={errors.coorientador} placeholder="Sem coorientador" clearable />
            </Field>
          </div>
        </div>

        <div className="form-section">
          <h2>Banca examinadora</h2>
          <p>Por padrão, o orientador preside a banca. Os três membros precisam ser diferentes.</p>
          <div className="form-grid">
            <Field label="Presidente" required error={errors.presidente} className="full">
              <Combobox options={professorOptions} value={values.presidente} onChange={set('presidente')} invalid={errors.presidente} placeholder="Buscar professor..." />
            </Field>
            <Field label="1º membro" required error={errors.primeiro_membro}>
              <Combobox options={professorOptions} value={values.primeiro_membro} onChange={set('primeiro_membro')} invalid={errors.primeiro_membro} placeholder="Buscar professor..." />
            </Field>
            <Field label="2º membro" required error={errors.segundo_membro}>
              <Combobox options={professorOptions} value={values.segundo_membro} onChange={set('segundo_membro')} invalid={errors.segundo_membro} placeholder="Buscar professor..." />
            </Field>
          </div>
        </div>

        <div className="form-section">
          <h2>Arquivo do trabalho</h2>
          <p>Versão em PDF do TCC. Pode ser enviada agora ou depois.</p>
          <Field error={errors.arquivo}>
            <FileDropzone
              file={file}
              currentUrl={removeCurrent ? null : currentFile}
              onFile={handleFile}
              onRemoveCurrent={() => setRemoveCurrent(true)}
              progress={progress}
              error={errors.arquivo}
            />
          </Field>
          {removeCurrent && !file && (
            <p className="field-hint" style={{ marginTop: 8 }}>
              O arquivo atual será removido ao salvar.{' '}
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRemoveCurrent(false)}>
                Manter arquivo
              </button>
            </p>
          )}
        </div>

        <div className="form-footer">
          <Link className="btn" to={isEdit ? `/tccs/${id}` : '/tccs'}>
            Cancelar
          </Link>
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? (file && progress !== null ? `Enviando... ${progress}%` : 'Salvando...') : isEdit ? 'Salvar alterações' : 'Cadastrar TCC'}
          </button>
        </div>
      </form>
    </>
  );
}
