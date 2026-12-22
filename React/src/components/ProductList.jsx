import ProductCard from './ProductCard';
export default function ProductList({products}){if(!products.length)return <div className="col-12"><div className="alert alert-info">По вашему запросу ничего не найдено. Попробуйте изменить параметры поиска.</div></div>; return products.map(product=><ProductCard key={product.id} product={product}/>)}
