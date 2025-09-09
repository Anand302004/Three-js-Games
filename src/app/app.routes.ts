import { Routes } from '@angular/router';
import { SnackGameComponent } from './snack-game/snack-game.component';
import { HomeComponent } from './home/home.component';
import { DollGameComponent } from './doll-game/doll-game.component';
import { CubeSlamComponent } from './cube-slam/cube-slam.component';

export const routes: Routes = [
      {path:'',redirectTo:'home',pathMatch:'full'},
  {path:'home',component:HomeComponent},
    {path:'snackGame', component:SnackGameComponent},
    {path:'dollGame', component:DollGameComponent},
    {path:'cubeSlam',component:CubeSlamComponent}
];
