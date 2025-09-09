import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DollGameComponent } from './doll-game.component';

describe('DollGameComponent', () => {
  let component: DollGameComponent;
  let fixture: ComponentFixture<DollGameComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DollGameComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DollGameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
