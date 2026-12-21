import { ColdBoxFrame } from './ColdBoxFrame';
import Runner from '../../../tools/visual/native-gallery';
import Login from '../app/login';
import Orders from '../app/orders';
import Pack from '../app/orders/[id]/pack';
import Load from '../app/orders/[id]/load';
import Inventory from '../app/inventory';
import Restock from '../app/restock';
import Queue from '../app/prescriptions';
import Review from '../app/prescriptions/[id]';
import { useHubStore } from '../lib/store';
import { setScene } from './seed';
const screens = {
  'S8x-05': ColdBoxFrame,
  'HM-01--sign-in': Login,
  'HM-01--code': Login,
  'S3x-01': Login,
  'S3x-02': Login,
  'HM-02--board': Orders,
  'HM-02--empty-offline': Orders,
  'HM-03--reject': Orders,
  'S3x-03': Orders,
  'S3x-04': Orders,
  'S3x-09': Orders,
  'HM-04--pick': Pack,
  'HM-04--too-heavy': Pack,
  'S3x-05': Pack,
  'HM-05--scan': Load,
  'HM-05--wrong-box': Load,
  'HM-05--launched': Load,
  'S3x-06': Load,
  'S3x-07': Load,
  'S3x-08': Load,
  'HM-06--list': Inventory,
  'HM-06--edit': Inventory,
  'S4x-01': Inventory,
  'S4x-02': Inventory,
  'HM-07--review': Restock,
  'HM-07--requests': Restock,
  'S4x-03': Restock,
  'S4x-04': Restock,
  'HM-08--queue': Queue,
  'HM-08--review-lines': Review,
  'HM-08--review-photo': Review,
  'S5x-06': Queue,
  'S5x-07': Review,
};
function prepare(name: string) {
  setScene(name);
  useHubStore.setState({
    user: {
      id: 'demo',
      name: 'Kavya J.',
      phone: '+919825012345',
      role: 'hub_staff',
      language: 'en',
      hub_id: 'demo',
      is_pharmacist: true,
    },
    accessToken: null,
  });
}
export default function Gallery() {
  return <Runner screens={screens} prepare={prepare} />;
}
