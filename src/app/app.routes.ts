import { LoginPage } from './Pages/login-page/login-page';
import { SignupComponent } from './Pages/signup-page/signup-page';


import { HomePage } from './Pages/home-page/home-page';
import { Batches } from './Pages/batches/batches';
import { BatchDetails } from './Pages/batch-details/batch-details';
import { SpIds } from './Pages/sp-ids/sp-ids';
import { SpDetails } from './Pages/sp-page/sp-page';
import { DTable } from './app/Pages/d-table/d-table';
import { CreatePage } from './app/Pages/create-page/create-page';

export const routes: any[] = [
  {
    path: 'login-page',
    component: LoginPage
  },
  {
    path: 'signup-page',
    component: SignupComponent
  },
  {
    path: '',
    component: HomePage,
    children: [
      {
        path: '',
        redirectTo: 'batches',
        pathMatch: 'full'
      },
      {
        path: 'batches',
        component: Batches
      },
      {
        path: 'batch/:id',
        component: BatchDetails
      },
      {
        path: 'sp-page',
        component: SpIds
      },
      {
        path: 'sp/:id',
        component: SpDetails
      },
      {
        path: 'd-table',
        component: DTable
      },
      {
        path: 'create-page',
        component: CreatePage
      }
    ]
  }
];