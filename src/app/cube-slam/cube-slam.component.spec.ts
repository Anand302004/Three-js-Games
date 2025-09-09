import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CubeSlamComponent } from './cube-slam.component';

describe('CubeSlamComponent', () => {
  let component: CubeSlamComponent;
  let fixture: ComponentFixture<CubeSlamComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CubeSlamComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CubeSlamComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
