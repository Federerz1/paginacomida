// Lógica simple usando localStorage para demo de usuarios, menús (hamburguesas) y compras.

const STORAGE = {
	USERS: 'rds_users',
	CURRENT: 'rds_current',
	MENUS: 'rds_menus',
	PURCHASES: 'rds_purchases'
};

function $(id){return document.getElementById(id)}

function save(key, value){localStorage.setItem(key, JSON.stringify(value));}
function load(key){const v = localStorage.getItem(key); return v? JSON.parse(v) : null}

function init(){
	if(!load(STORAGE.USERS)) save(STORAGE.USERS, []);
	if(!load(STORAGE.MENUS)){
		// datos iniciales
		save(STORAGE.MENUS, [
			{id: genId(), name:'Hamburguesa Clásica', desc:'Carne, lechuga, tomate, queso.', price:8.5, image:'https://images.pexels.com/photos/1639566/pexels-photo-1639566.jpeg', owner:'demo'}
		]);
	}
	if(!load(STORAGE.PURCHASES)) save(STORAGE.PURCHASES, []);

	bindEvents();
	renderAll();
}

function genId(){return Math.random().toString(36).slice(2,9)}

function bindEvents(){
	$('registerForm').addEventListener('submit', e => {e.preventDefault(); register();});
	$('loginForm').addEventListener('submit', e => {e.preventDefault(); login();});
	$('logoutBtn').addEventListener('click', logout);
	$('addMenuForm').addEventListener('submit', e => {e.preventDefault(); addMenu();});
	const top = document.getElementById('topLoginBtn');
	if(top) top.addEventListener('click', openLoginFromTop);
	const quick = document.getElementById('quickRegisterForm');
	if(quick) quick.addEventListener('submit', e => {e.preventDefault(); quickRegister();});
}

function register(){
	const username = $('regUsername').value.trim();
	const role = $('regRole').value;
	if(!username) return alert('Ingrese un nombre de usuario');
	const users = load(STORAGE.USERS) || [];
	if(users.find(u=>u.username===username)) return alert('Usuario ya existe. Elija otro nombre o haga login.');
	users.push({username,role});
	save(STORAGE.USERS, users);
	alert('Registrado. Ahora inicie sesión.');
	$('regUsername').value='';
}

function login(){
	const username = $('loginUsername').value.trim();
	const users = load(STORAGE.USERS) || [];
	const user = users.find(u=>u.username===username);
	if(!user) return alert('Usuario no encontrado. Regístrese primero.');
	save(STORAGE.CURRENT, user);
	$('loginUsername').value='';
	renderAll();
}

function logout(){localStorage.removeItem(STORAGE.CURRENT);renderAll();}

function getCurrent(){return load(STORAGE.CURRENT)}

function renderAll(){
	renderAuth();
	renderMenus();
	renderPanels();
}

function renderAuth(){
	const cur = getCurrent();
	if(cur){
		$('currentUserBox').classList.remove('hidden');
		$('currentUserName').textContent = cur.username;
		$('currentUserRole').textContent = cur.role;
		$('registerForm').classList.add('hidden');
		$('loginForm').classList.add('hidden');
	} else {
		$('currentUserBox').classList.add('hidden');
		$('registerForm').classList.remove('hidden');
		$('loginForm').classList.remove('hidden');
	}
}

function openLoginFromTop(){
	// Mostrar/ocultar el formulario rápido de carga de 1 usuario y enfocar
	const quickWrap = document.getElementById('quickRegister');
	if(quickWrap){
		quickWrap.classList.toggle('hidden');
		if(!quickWrap.classList.contains('hidden')){
			quickWrap.scrollIntoView({behavior:'smooth',block:'center'});
			setTimeout(()=>{ const input = document.getElementById('quickUsername'); if(input) input.focus(); },300);
		}
	}
}

function quickRegister(){
	const username = $('quickUsername').value.trim();
	const role = $('quickRole').value;
	if(!username) return alert('Ingrese un nombre de usuario');
	const users = load(STORAGE.USERS) || [];
	if(users.find(u=>u.username===username)) return alert('Usuario ya existe.');
	users.push({username,role});
	save(STORAGE.USERS, users);
	alert(`Usuario ${username} cargado correctamente.`);
	// limpiar y ocultar
	$('quickUsername').value='';
	const quickWrap = document.getElementById('quickRegister');
	if(quickWrap) quickWrap.classList.add('hidden');
}

function renderMenus(){
	const menus = load(STORAGE.MENUS) || [];
	const menuList = $('menuList');
	menuList.innerHTML='';
	menus.forEach(m=>{
		const item = document.createElement('div'); item.className='menu-item';
		const img = document.createElement('img'); img.src = m.image || 'https://via.placeholder.com/400x300?text=Hamburguesa';
		const meta = document.createElement('div'); meta.className='meta';
		const h = document.createElement('h4'); h.textContent = m.name;
		const p = document.createElement('p'); p.textContent = m.desc || '';
		const bottom = document.createElement('div'); bottom.style.display='flex'; bottom.style.justifyContent='space-between'; bottom.style.alignItems='center';
		const price = document.createElement('div'); price.className='price'; price.textContent = `$ ${Number(m.price).toFixed(2)}`;
		const buy = document.createElement('button'); buy.className='btn'; buy.textContent='Comprar'; buy.addEventListener('click',()=>buyMenu(m.id));
		bottom.appendChild(price); bottom.appendChild(buy);
		meta.appendChild(h); meta.appendChild(p); meta.appendChild(bottom);
		item.appendChild(img); item.appendChild(meta);
		menuList.appendChild(item);
	})
}

function addMenu(){
	const cur = getCurrent();
	if(!cur || cur.role!=='vendedor') return alert('Sólo vendedores pueden publicar menús.');
	const name = $('menuName').value.trim();
	const image = $('menuImage').value.trim();
	const desc = $('menuDesc').value.trim();
	const price = parseFloat($('menuPrice').value);
	if(!name || isNaN(price)) return alert('Complete nombre y precio');
	const menus = load(STORAGE.MENUS) || [];
	const menu = {id: genId(), name, image, desc, price, owner: cur.username};
	menus.push(menu);
	save(STORAGE.MENUS, menus);
	$('menuName').value=''; $('menuImage').value=''; $('menuDesc').value=''; $('menuPrice').value='';
	renderAll();
}

function buyMenu(menuId){
	const cur = getCurrent();
	if(!cur) return alert('Debes iniciar sesión para comprar.');
	if(cur.role !== 'comprador') return alert('Debes ser comprador para realizar compras.');
	const menus = load(STORAGE.MENUS) || [];
	const menu = menus.find(m=>m.id===menuId);
	if(!menu) return alert('Producto no encontrado');
	const purchases = load(STORAGE.PURCHASES) || [];
	purchases.push({id: genId(), menuId, buyer: cur.username, seller: menu.owner, time: new Date().toISOString(), itemName: menu.name, price: menu.price});
	save(STORAGE.PURCHASES, purchases);
	alert('Compra registrada. Gracias!');
	renderAll();
}

function renderPanels(){
	const cur = getCurrent();
	const sellerPanel = $('sellerPanel');
	const buyerPanel = $('buyerPanel');
	sellerPanel.classList.add('hidden'); buyerPanel.classList.add('hidden');
	if(!cur) return;
	if(cur.role === 'vendedor'){
		sellerPanel.classList.remove('hidden');
		renderSellerSales(cur.username);
	}
	if(cur.role === 'comprador'){
		buyerPanel.classList.remove('hidden');
		renderBuyerHistory(cur.username);
	}
}

function renderSellerSales(username){
	const purchases = load(STORAGE.PURCHASES) || [];
	const mySales = purchases.filter(p=>p.seller===username);
	const ul = $('buyersList'); ul.innerHTML='';
	if(mySales.length===0){ ul.innerHTML='<li>No hay compras aún.</li>'; return }
	mySales.forEach(s=>{
		const li = document.createElement('li');
		li.textContent = `${s.buyer} — ${s.itemName} — $${Number(s.price).toFixed(2)} — ${new Date(s.time).toLocaleString()}`;
		ul.appendChild(li);
	})
}

function renderBuyerHistory(username){
	const purchases = load(STORAGE.PURCHASES) || [];
	const my = purchases.filter(p=>p.buyer===username);
	const ul = $('purchaseHistory'); ul.innerHTML='';
	if(my.length===0){ ul.innerHTML='<li>No hay compras.</li>'; return }
	my.forEach(p=>{
		const li = document.createElement('li');
		li.textContent = `${p.itemName} — $${Number(p.price).toFixed(2)} — ${new Date(p.time).toLocaleString()} (vendedor: ${p.seller})`;
		ul.appendChild(li);
	})
}

window.addEventListener('DOMContentLoaded', init);

