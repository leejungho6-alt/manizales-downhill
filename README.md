# Manizales Downhill

**Blender · Three.js · WebGL 2**　｜　1.25 km · 고도차 121 m · 계단 313단 · 점프대 6개

**[브라우저에서 바로 플레이](https://leejungho6-alt.github.io/manizales-downhill/)**　·　[플레이와 빌드 가이드](GUIDE.md)　·　[코스 재현 과정과 자료 출처](SOURCES.md)

[![마니살레스 다운힐의 세르반테스 계단 출발 화면](cover.jpg)](https://leejungho6-alt.github.io/manizales-downhill/)

콜롬비아 마니살레스의 주택가에서 축구장까지 내려가는 3D 산악자전거 타임 트라이얼입니다. 첫 62m에서 고도가 약 21m 낮아집니다. 좁은 계단, 급커브, 벽 타기, 큰길의 점프대를 지나 결승선에 도전하세요.

| 1인칭 · 핸들 시점 | 3인칭 · 추적 시점 |
| --- | --- |
| ![펜스 사이의 계단을 내려가는 1인칭 화면](media/stairs.jpg) | ![라이더 뒤에서 본 골목의 경사와 관중](media/chase.jpg) |

## 구현 과정

**경사를 어떻게 전달할까?** 노면과 같은 각도로 카메라를 기울이면 급경사도 평지처럼 보였습니다. 노면의 기울기, 라이더의 자세, 전방의 높이 변화를 따로 계산하고 카메라가 뒤늦게 반응하도록 조정했습니다. 가까운 펜스와 바닥에는 속도와 거리에 따라 달라지는 모션 블러를 적용했습니다.

**영상에 보이지 않는 거리**는 OpenStreetMap의 건물 윤곽과 지표면 높이 자료, 위성·항공사진을 참고해 구성했습니다. 블렌더에서 만든 도로와 물리 계산이 같은 경로 데이터를 사용합니다. 폭과 계단 높이는 영상과 지형에서 추정한 값입니다.

**브라우저에서의 주행**을 위해 블렌더 메시의 좌표를 16비트 값으로 변환하고 재질 번호를 면 단위로 저장했습니다. 관중은 가까운 거리에서만 정교한 모델을 표시합니다. 주행 중에는 경사에 따른 가속, 코너에서의 쏠림, 점프와 착지를 계산합니다. 기본 진행 방향에는 조향 보조가 적용됩니다.

## 플레이

W로 출발합니다. A와 D로 조향하고 S로 제동합니다. C로 시점을 바꾸고 H로 계기판을 숨길 수 있습니다. 코스 보기에서 8개 구간 중 하나를 골라 연습할 수 있습니다.

로컬에서는 이 폴더에서 아래 명령을 실행한 뒤 [게임 열기](http://127.0.0.1:8000/)로 접속하세요. WebGL 2를 지원하는 브라우저가 필요합니다.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## 코드 살펴보기

| 파일 | 역할 |
| --- | --- |
| [blender/route.py](blender/route.py) | 경로, 폭, 높이, 계단참, 점프대 배치 |
| [blender/make.py](blender/make.py) · [blender/pack.py](blender/pack.py) | 블렌더 장면 생성과 게임용 메시 변환 |
| [src/ride.js](src/ride.js) | 주행 물리, 라이더 관절, 시점과 효과음 |
| [src/materials.js](src/materials.js) · [src/lens.js](src/lens.js) | 재질, 흐린 하늘의 조명, 화면 효과 |
| [tools/check-web.cjs](tools/check-web.cjs) | 프로젝트 하위 경로의 파일 로딩과 조작 테스트 |

## 크레딧

실제 경기의 [GoPro 주행 영상](https://www.youtube.com/watch?v=h8vxjW6MvaA)을 참고한 비공식 프로젝트입니다. 영상의 프레임이나 음원은 포함하지 않았습니다. 게임 및 블렌더 생성 코드 제작에 OpenAI Codex를 활용했습니다.

도로와 건물 자료 © [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright) · 지형 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) · 재질 [Poly Haven](https://polyhaven.com/license) · [Three.js MIT](vendor/LICENSE-three.txt) · [Anton OFL](vendor/LICENSE-Anton.txt). 개별 데이터와 사용 조건은 [SOURCES.md](SOURCES.md)에 정리했습니다.
