F=[('X00105',1,'trigger','activated'),('X00105',2,'trigger','passive'),('X00105',2,'duration','while_on_field'),('X00105',2,'value','무소울2;유소울1')]
for n in range(370,377): F.append((f'X00{n}',2,'trigger','passive'))
import re
attrs={'암흑':'X02767','불':'X02768','물':'X02769','숲':'X02770','금속':'X02771','대지':'X02772','빛':'X02773'}
for a,i in attrs.items(): F.append((i,2,'value',f'무소울1;{a}유소울2'))
for a,i in zip(['암흑','불','물','숲','금속','대지','빛'],['X02804','X02805','X02806','X02807','X02808','X02809','X02810']): F.append((i,2,'value',f'{a}유소울2;무소울1'))
F+=[('X00592',1,'condition','슬롯 유닛 제외; 레벨 ≤ 슬롯 유닛 레벨'),('X00663',1,'value','skill=치료능력')]
