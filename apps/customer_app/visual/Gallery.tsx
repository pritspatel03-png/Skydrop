import { RefillHome, RefillSettingsFrame } from './RefillFrames';
import Runner from '../../../tools/visual/native-gallery';
import Splash from '../app/index';
import Login from '../app/login';
import Verify from '../app/verify';
import Home from '../app/(tabs)/home';
import Orders from '../app/(tabs)/orders';
import Rx from '../app/(tabs)/prescriptions';
import Product from '../app/product/[id]';
import Products from '../app/products';
import Search from '../app/search';
import Cart from '../app/cart';
import Checkout from '../app/checkout';
import Drop from '../app/drop-point';
import Placed from '../app/order-placed';
import Track from '../app/orders/[id]/track';
import Collect from '../app/orders/[id]/collect';
import Detail from '../app/orders/[id]/detail';
import { useAppStore } from '../lib/store';
import { setScene, preview } from './seed';
import { Intro, Name, Area, Address, Privacy, Demo } from './Additional';
const screens = {
  'S8x-03--home-card': RefillHome,
  'S8x-03--settings': RefillSettingsFrame,
  C01: Splash,
  C02: Intro,
  C03: Login,
  C04: Verify,
  'C04b--wrong-code': Verify,
  'C04b--expired': Verify,
  'S1x-01': Name,
  'S1x-08--too-many-requests': Login,
  'S1x-08--didnt-get-code': Verify,
  C05: Drop,
  'S1x-02--permission': Area,
  'S1x-02--outside-area': Drop,
  'S1x-09': Area,
  C06: Home,
  'S1x-07': Home,
  C07: Products,
  'S1x-03': Search,
  'S1x-04': Product,
  'S1x-06--no-results': Search,
  'S1x-06--empty-cart': Cart,
  'S1x-06--offline': Home,
  C08: Cart,
  'S1x-05': Cart,
  'S1x-10': Checkout,
  C09: Checkout,
  C14: Placed,
  C11: Track,
  C12: Track,
  'S2x-01--packing': Track,
  'S2x-01--arrived': Track,
  'S2x-01--reconnecting': Track,
  C13: Collect,
  'S2x-02--code-not-ready': Collect,
  'S2x-02--delivered-rating': Collect,
  'S2x-03--list': Orders,
  'S2x-03--detail': Detail,
  'S2x-03--cancel-sheet': Detail,
  'S4x-08--drop-unavailable': Drop,
  'S4x-08--cart-blocked': Cart,
  'S4x-09--drones-off': Track,
  'S4x-09--too-heavy': Track,
  'S5x-01--choose': Checkout,
  'S5x-01--confirming': Checkout,
  'S5x-01--declined': Checkout,
  'S5x-02--needed': Rx,
  'S5x-02--reading': Rx,
  'S5x-02--read': Rx,
  'S5x-03--approved': Rx,
  'S5x-03--need-info': Rx,
  'S5x-04--paused': Home,
  'S5x-04--compare': Cart,
  'S5x-05--range': Track,
  'S5x-05--why': Track,
  'S6x-01--looks-right': Address,
  'S6x-01--wrong-pin': Address,
  'S6x-01--saved': Address,
  'S6x-02--privacy': Privacy,
  'S6x-02--demo-ribbon': Demo,
};
function prepare(name: string) {
  setScene(name);
  const cart = [
    'Paracetamol 650 mg',
    'ORS sachet',
    'Amlodipine 5 mg',
    'Glucometer strips × 25',
  ].map((label, i) => ({
    product_id: ['para', 'ors', 'amlo', 'glucose'][i],
    name: label,
    qty: [2, 5, 1, 1][i],
    price_paise: [3000, 2100, 4800, 19900][i],
  }));
  useAppStore.setState({
    hydrated: true,
    cart: preview('C06', 'S5x-04--paused', 'S1x-06--empty-cart')
      ? []
      : preview('C07', 'S1x-03', 'S1x-04')
        ? cart.slice(0, 1)
        : cart,
    defaultDropPoint: { id: 'test', name: 'Navrangpura Bus Stop', hub_id: 'demo' },
    user: {
      id: 'sample',
      phone: '+919825012345',
      role: 'customer',
      name: 'Meena',
      language: 'en',
      hub_id: null,
      is_pharmacist: false,
      default_drop_point_id: 'test',
    },
    accessToken: null,
    rxId: preview('S5x-02--reading', 'S5x-02--read', 'S5x-03--approved', 'S5x-03--need-info')
      ? 'rx'
      : null,
  });
}
export default function Gallery() {
  return <Runner screens={screens} prepare={prepare} />;
}
