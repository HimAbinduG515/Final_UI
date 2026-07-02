import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpIds } from './sp-ids';

describe('SpIds', () => {
  let component: SpIds;
  let fixture: ComponentFixture<SpIds>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpIds],
    }).compileComponents();

    fixture = TestBed.createComponent(SpIds);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
