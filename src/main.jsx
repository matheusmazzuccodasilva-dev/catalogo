import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const STORAGE_KEY = 'catalogo_estoque_desafio';
const LOW_STOCK_LIMIT = 5;

const initialData = {
  categories: [
    { id: crypto.randomUUID(), name: 'Eletrônicos', description: 'Produtos eletrônicos em geral' },
    { id: crypto.randomUUID(), name: 'Acessórios', description: 'Itens complementares e acessórios' }
  ],
  products: [],
  movements: []
};

function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : initialData;
}

function App() {
  const [logged, setLogged] = useState(localStorage.getItem('logged') === 'true');
  const [data, setData] = useState(loadData);
  const [activePage, setActivePage] = useState('dashboard');
  const [toast, setToast] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  function showToast(message) {
    setToast(message);
    setTimeout(() => setToast(''), 3500);
  }

  function logout() {
    localStorage.removeItem('logged');
    setLogged(false);
  }

  if (!logged) {
    return <Login onLogin={() => setLogged(true)} />;
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h1>Estoque Pro</h1>
        <p>Sistema de catálogo e controle de estoque</p>

        <button className={activePage === 'dashboard' ? 'active' : ''} onClick={() => setActivePage('dashboard')}>Dashboard</button>
        <button className={activePage === 'categorias' ? 'active' : ''} onClick={() => setActivePage('categorias')}>Categorias</button>
        <button className={activePage === 'produtos' ? 'active' : ''} onClick={() => setActivePage('produtos')}>Produtos</button>
        <button className={activePage === 'movimentacoes' ? 'active' : ''} onClick={() => setActivePage('movimentacoes')}>Movimentações</button>
        <button className="logout" onClick={logout}>Sair</button>
      </aside>

      <main className="content">
        {toast && <div className="toast">{toast}</div>}

        {activePage === 'dashboard' && <Dashboard data={data} />}
        {activePage === 'categorias' && <Categories data={data} setData={setData} showToast={showToast} />}
        {activePage === 'produtos' && <Products data={data} setData={setData} showToast={showToast} />}
        {activePage === 'movimentacoes' && <Movements data={data} setData={setData} showToast={showToast} />}
      </main>
    </div>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('admin@estoque.com');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();

    if (email === 'admin@estoque.com' && password === '123456') {
      localStorage.setItem('logged', 'true');
      onLogin();
      return;
    }

    setError('E-mail ou senha inválidos. Use admin@estoque.com e senha 123456.');
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>Catálogo de Produtos</h1>
        <p>Controle de estoque com login, produtos, categorias e movimentações.</p>

        {error && <div className="error">{error}</div>}

        <label>E-mail</label>
        <input value={email} onChange={e => setEmail(e.target.value)} />

        <label>Senha</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} />

        <button type="submit">Entrar</button>
      </form>
    </div>
  );
}

function Dashboard({ data }) {
  const lowStockProducts = data.products.filter(product => product.quantity < LOW_STOCK_LIMIT);

  const productsByCategory = data.categories.map(category => ({
    category: category.name,
    total: data.products.filter(product => product.categoryId === category.id).length
  }));

  const recentMovements = [...data.movements].slice(-5).reverse();

  return (
    <section>
      <Header title="Dashboard" subtitle="Resumo geral do sistema" />

      <div className="cards">
        <Metric title="Categorias" value={data.categories.length} />
        <Metric title="Produtos" value={data.products.length} />
        <Metric title="Estoque baixo" value={lowStockProducts.length} danger={lowStockProducts.length > 0} />
        <Metric title="Movimentações" value={data.movements.length} />
      </div>

      <div className="grid-two">
        <div className="panel">
          <h2>Produtos com estoque baixo</h2>
          {lowStockProducts.length === 0 ? <p>Nenhum produto com estoque baixo.</p> : (
            lowStockProducts.map(product => (
              <div className="list-item danger-bg" key={product.id}>
                <strong>{product.name}</strong>
                <span>{product.quantity} unidade(s)</span>
              </div>
            ))
          )}
        </div>

        <div className="panel">
          <h2>Total de produtos por categoria</h2>
          {productsByCategory.map(item => (
            <div className="list-item" key={item.category}>
              <strong>{item.category}</strong>
              <span>{item.total}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <h2>Movimentações recentes</h2>
        {recentMovements.length === 0 ? <p>Nenhuma movimentação registrada.</p> : recentMovements.map(movement => (
          <div className="list-item" key={movement.id}>
            <strong>{movement.type.toUpperCase()} - {movement.productName}</strong>
            <span>{movement.quantity} un. | {movement.date}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Categories({ data, setData, showToast }) {
  const [form, setForm] = useState({ name: '', description: '' });
  const [editingId, setEditingId] = useState(null);

  function submit(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      showToast('Informe o nome da categoria.');
      return;
    }

    if (editingId) {
      setData(prev => ({
        ...prev,
        categories: prev.categories.map(category => category.id === editingId ? { ...category, ...form } : category)
      }));
      setEditingId(null);
      showToast('Categoria atualizada com sucesso.');
    } else {
      setData(prev => ({
        ...prev,
        categories: [...prev.categories, { id: crypto.randomUUID(), ...form }]
      }));
      showToast('Categoria criada com sucesso.');
    }

    setForm({ name: '', description: '' });
  }

  function edit(category) {
    setForm({ name: category.name, description: category.description });
    setEditingId(category.id);
  }

  function remove(id) {
    const hasProducts = data.products.some(product => product.categoryId === id);
    if (hasProducts) {
      showToast('Não é possível excluir uma categoria vinculada a produtos.');
      return;
    }

    setData(prev => ({ ...prev, categories: prev.categories.filter(category => category.id !== id) }));
    showToast('Categoria excluída.');
  }

  return (
    <section>
      <Header title="Categorias" subtitle="Criar, listar, editar e excluir categorias" />

      <form className="form" onSubmit={submit}>
        <input placeholder="Nome da categoria" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Descrição" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        <button>{editingId ? 'Salvar edição' : 'Adicionar categoria'}</button>
      </form>

      <div className="panel">
        {data.categories.map(category => (
          <div className="table-row" key={category.id}>
            <div>
              <strong>{category.name}</strong>
              <p>{category.description}</p>
            </div>
            <div className="actions">
              <button onClick={() => edit(category)}>Editar</button>
              <button className="danger" onClick={() => remove(category.id)}>Excluir</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Products({ data, setData, showToast }) {
  const emptyForm = { name: '', description: '', price: '', quantity: '', categoryId: '' };
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  function submit(event) {
    event.preventDefault();

    if (!form.name.trim() || !form.categoryId || Number(form.price) < 0 || Number(form.quantity) < 0) {
      showToast('Preencha nome, categoria, preço e quantidade corretamente.');
      return;
    }

    const product = {
      ...form,
      price: Number(form.price),
      quantity: Number(form.quantity)
    };

    if (editingId) {
      setData(prev => ({
        ...prev,
        products: prev.products.map(item => item.id === editingId ? { ...item, ...product } : item)
      }));
      setEditingId(null);
      showToast('Produto atualizado com sucesso.');
    } else {
      setData(prev => ({
        ...prev,
        products: [...prev.products, { id: crypto.randomUUID(), ...product }]
      }));
      showToast('Produto criado com sucesso.');
    }

    setForm(emptyForm);
  }

  function edit(product) {
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: product.quantity,
      categoryId: product.categoryId
    });
    setEditingId(product.id);
  }

  function remove(id) {
    setData(prev => ({
      ...prev,
      products: prev.products.filter(product => product.id !== id),
      movements: prev.movements.filter(movement => movement.productId !== id)
    }));
    showToast('Produto excluído.');
  }

  function categoryName(categoryId) {
    return data.categories.find(category => category.id === categoryId)?.name || 'Sem categoria';
  }

  return (
    <section>
      <Header title="Produtos" subtitle="Produtos vinculados a categorias" />

      <form className="form product-form" onSubmit={submit}>
        <input placeholder="Nome" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Descrição" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        <input type="number" step="0.01" placeholder="Preço" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
        <input type="number" placeholder="Quantidade" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
        <select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}>
          <option value="">Selecione uma categoria</option>
          {data.categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
        <button>{editingId ? 'Salvar edição' : 'Adicionar produto'}</button>
      </form>

      <div className="panel">
        {data.products.length === 0 ? <p>Nenhum produto cadastrado.</p> : data.products.map(product => (
          <div className={product.quantity < LOW_STOCK_LIMIT ? 'table-row low-stock' : 'table-row'} key={product.id}>
            <div>
              <strong>{product.name}</strong>
              <p>{product.description}</p>
              <small>Categoria: {categoryName(product.categoryId)} | Preço: R$ {product.price.toFixed(2)} | Estoque: {product.quantity}</small>
              {product.quantity < LOW_STOCK_LIMIT && <span className="badge">Estoque baixo</span>}
            </div>
            <div className="actions">
              <button onClick={() => edit(product)}>Editar</button>
              <button className="danger" onClick={() => remove(product.id)}>Excluir</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Movements({ data, setData, showToast }) {
  const [form, setForm] = useState({ productId: '', type: 'entrada', quantity: '', date: new Date().toISOString().slice(0, 10), note: '' });

  function submit(event) {
    event.preventDefault();

    const quantity = Number(form.quantity);
    const product = data.products.find(item => item.id === form.productId);

    if (!product || quantity <= 0 || !form.date) {
      showToast('Selecione um produto, informe quantidade e data válidas.');
      return;
    }

    if (form.type === 'saida' && quantity > product.quantity) {
      showToast('Saída não permitida: quantidade maior que o estoque disponível.');
      return;
    }

    const newQuantity = form.type === 'entrada' ? product.quantity + quantity : product.quantity - quantity;

    const movement = {
      id: crypto.randomUUID(),
      productId: product.id,
      productName: product.name,
      type: form.type,
      quantity,
      date: form.date,
      note: form.note
    };

    setData(prev => ({
      ...prev,
      products: prev.products.map(item => item.id === product.id ? { ...item, quantity: newQuantity } : item),
      movements: [...prev.movements, movement]
    }));

    showToast('Movimentação registrada e estoque atualizado automaticamente.');
    setForm({ productId: '', type: 'entrada', quantity: '', date: new Date().toISOString().slice(0, 10), note: '' });
  }

  return (
    <section>
      <Header title="Movimentações" subtitle="Registrar entradas e saídas de estoque" />

      <form className="form movement-form" onSubmit={submit}>
        <select value={form.productId} onChange={e => setForm({ ...form, productId: e.target.value })}>
          <option value="">Selecione o produto</option>
          {data.products.map(product => <option key={product.id} value={product.id}>{product.name} — estoque: {product.quantity}</option>)}
        </select>
        <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
          <option value="entrada">Entrada</option>
          <option value="saida">Saída</option>
        </select>
        <input type="number" placeholder="Quantidade" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
        <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
        <input placeholder="Observação" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
        <button>Registrar movimentação</button>
      </form>

      <div className="panel">
        {data.movements.length === 0 ? <p>Nenhuma movimentação registrada.</p> : [...data.movements].reverse().map(movement => (
          <div className="table-row" key={movement.id}>
            <div>
              <strong>{movement.type.toUpperCase()} - {movement.productName}</strong>
              <p>{movement.note || 'Sem observação'}</p>
              <small>Quantidade: {movement.quantity} | Data: {movement.date}</small>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Header({ title, subtitle }) {
  return (
    <div className="header">
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
  );
}

function Metric({ title, value, danger }) {
  return (
    <div className={danger ? 'metric danger-bg' : 'metric'}>
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
