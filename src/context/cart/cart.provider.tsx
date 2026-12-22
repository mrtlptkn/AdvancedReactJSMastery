// ilk adım context oluşturma ve contextTypeları oluşturma ve contextState oluşturma

import { useReducer } from 'react';
import { CartContext, initialCartState } from './cart.context';
import type { CartState } from '../../model/cart';

// useContext ile Context içerisinde state ve methodlara erişebiliriz.

// Karmaşık state güncellemelerinde (birden fazla alanın birbirine bağlı şekilde değişmesi gibi) useState yerine
// useReducer kullanmak, güncelleme mantığını component dışına çıkarıp tek bir yerde (reducer) toplamamızı sağlar.
// Redux'taki reducer mantığıyla birebir aynıdır, sadece store yerine component local state'i yönetir.

// ÖNEMLİ
/*

Redux useSelector ile useDispatch Hooklarını birbirinden ayırdığı için. Dispatch ederken ilgili state güncellense bile component render almaz. Componentin render alması için useSelector ile componentin state dinlemesi gerekir. 
 
Fakat ContextAPI kullanırken state ve dispatch işlemlerini aynı nesne üzerinden tek bir context ile sakladığımız için 
 
const values = {
        cart,
        addItem,
        removeItem,
        clearCart,
    };
 
bu durumda state güncelleyecek functionda state de useContext hook ile çağırılıdığında ve aynı Context baktığından gereksiz render oluşur.


Diğer Gözlem: Eğer Context API ile çalışırken Reduxdaki gibi tek bir provider yapsaydık bu durumda, provider içinde tanımlı olan statelerden herhangi biri değiştiriğinde bu stateleri useContext ile çağıran ne kadar component varsa ilgili state değerini ekranda göstermese bile render olacaktı. Fakat Redux useSelector mantığı ile sadece ilgili state bağlandığından bu gereksiz render durumu tek bir Provider tanımı ile bile mümkün değil. Sırf bu sebeplerin yönetiminin zorluğundan dolayı 1.Eğer Context API kullanılacaksa herbir context ayrılmalı ve kompleks state yönetimlerinde Redux ContextAPı yerine tercih edilmelidir.
*/

type CartAction =
	| {
			type: 'ADD_ITEM'; // action tipi
			payload: {
				// taşınacak değer
				name: string;
				productId: number;
				price: number;
				quantity: number;
			};
	  }
	| { type: 'REMOVE_ITEM'; payload: { productId: number } }
	| { type: 'CLEAR_CART' };

function cartReducer(state: CartState, action: CartAction): CartState {
	console.log('cartReducer: action', action);

	switch (action.type) {
		case 'ADD_ITEM': {
			// const { name, productId, price, quantity } = action.payload;
			const existingItem = state.items.find(
				(item) => item.productId === action.payload.productId,
			);

			if (existingItem) {
				state.items.forEach((item) => {
					if (item.productId == action.payload.productId) {
						item.quantity += 1;
					}
				});
			} else {
				state.items.push(action.payload);
			}

			state.total =
				state.total + action.payload.price * action.payload.quantity;

			// Test sonucunda  -> state değerini return state olarak gönderidiğimiz zaman state değiştirdiğimiz ekranda state referansı değişmediği için component render almadı ve son güncel değerin değişimini ancak componentten çıkıp component tekrar render alınca gördük
			// ama anlık değişimin componente yansıması ve componentin render almaya zorlamak için {... state} şeklinde yazmamız gerektiğini gördük.

			return { ...state };
		}
		case 'REMOVE_ITEM': {
			const itemToRemove = state.items.find(
				(item) => item.productId === action.payload.productId,
			);
			if (!itemToRemove) return state;

			state.items = state.items.filter(
				(item) => item.productId !== action.payload.productId,
			);
			state.total = state.total - itemToRemove.price * itemToRemove.quantity;

			return { ...state };
		}
		case 'CLEAR_CART':
			return { items: [], total: 0 }; // {} yeniden referans vereceği için state güncellenmesi ve componentin render edilmesi sağlanır.
		default:
			return state; // bunlar dışında state referansını değiştirme olduğu gibi tut.
	}
}


// useReducer -> compleks local state yönetiminde kullandığımız genel olarak 3 veya daha fazla case göre state güncelleme durumlarında yararlandığımı react bir hook. State güncelleme hook.
// normal kullanım useState kullanırız.

// Cart State güncelleme işlemlerini provider ile yapıyoruz.
const CartProvider = ({ children }: { children: React.ReactNode }) => {
	// state yönetimi için useReducer kullanımı: [state, dispatch]
	const [cart, dispatch] = useReducer(cartReducer, initialCartState);

	// sepete ürün ekleme işlevi -> dispatch ile reducer'a bir action gönderiyoruz
	const addItem = (item: {
		name: string;
		productId: number;
		price: number;
		quantity: number;
	}) => {
		dispatch({ type: 'ADD_ITEM', payload: item });
	};

	const removeItem = (productId: number) => {
		dispatch({ type: 'REMOVE_ITEM', payload: { productId } });
	};

	const clearCart = () => {
		dispatch({ type: 'CLEAR_CART' });
	};

	// Provider içerisinde tanımlı olan componentlerin tüketeceği Context.Consumer lere sağlanacak değerler
	const values = {
		cart,
		addItem,
		removeItem,
		clearCart,
	};

	// <CartProvider>
	// <UserInfo />
	// <UserProfile />
	// </CartProvider> ile sarmalanan componentlere context değerlerini sağlar

	return <CartContext.Provider value={values}>{children}</CartContext.Provider>;
};

export default CartProvider;

// Bu yapının uygulama geneline yansıtılması için Provider tanımını src/main.tsx tüm uygulamadaki componentleri sarmalayacak şekilde eklememiz gerekiyor.
