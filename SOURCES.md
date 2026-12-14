# 마니살레스 코스 재현 근거

## 확인한 내용

- [GoPro의 Racing Through Narrow Colombian Streets](https://www.youtube.com/watch?v=h8vxjW6MvaA)는 펠리페 아구르토의 2026년 마니살레스 도심 다운힐 영상입니다. 영상 설명과 YouTube가 제공하는 1초 간격의 320×180 미리보기 프레임으로 주행 순서, 노면과 색채를 확인했습니다.
- [마니살레스시의 2026년 1월 10일 교통 통제 공지](https://centrodeinformacion.manizales.gov.co/conozca-nuevos-cierres-y-manejos-viales-programados-en-la-feria-de-manizales/)에는 Carrera 27과 Calle 30 교차로부터 아라야네스 축구장까지가 통제 구역으로 나옵니다. [대회 보도](https://www.noticiasrcn.com/deportes/down-hill-en-la-feria-de-manizales-en-su-edicion-19-down-town-manizales-978773)의 1,250m를 게임 코스 길이로 사용했습니다.
- [OpenStreetMap의 해당 지역](https://www.openstreetmap.org/#map=17/5.0612/-75.5114)에서 교차로와 계단, 보행로, 구장 위치를 대조했습니다. 시작 기준점은 북위 5.06480°, 서경 75.51229°입니다. 결승선은 북위 약 5.05798°, 서경 약 75.51103°의 구장 안에 배치했습니다.
- [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) 위성·항공영상의 17~18단계 확대 화면을 참조했습니다. 초반의 밀집한 지붕과 좁은 블록, 중간에 시야가 트이는 녹지와 간선도로, 구장의 방향과 숲 경계를 반영했습니다. 원본 지도 타일과 동영상의 프레임 및 음원은 게임에 넣지 않았습니다.

| 원본 영상의 대략적인 시각 | 화면 단서 | 게임에 적용한 구간 |
| --- | --- | --- |
| 0분 06초~13초 | 관중 사이의 가파른 직선 계단과 색깔 있는 모서리 | Calle 30 출발 구간 |
| 0분 14초~26초 | 도로 점프와 오른쪽 벽 타기, 연속 회전 | 첫 점프대와 오른쪽 뱅크 |
| 0분 27초~38초 | 노란 집 옆 계단, 붉은 타일과 좁은 골목 | 두 갈래 계단 구간을 연결하는 짧은 도로 |
| 0분 39초~52초 | 왼쪽 뱅크와 검은 점프대 | 주택가의 2번 및 3번 점프대 |
| 0분 53초~1분 02초 | 옹벽과 공원 옆 좁은 길, 차선 합류 | 보행로와 합류 구간 |
| 1분 03초~12초 | 긴 직선의 경사, 점프와 횡단보도 | Calle 37의 고속 구간 |
| 1분 13초~26초 | 주택가와 마지막 좌우 회전 | 아라야네스 골목 |
| 1분 27초~34초 | 구장 진입과 잔디 위 점프 | 구장 입구와 최종 점프대, 결승선 |

## 추정 및 각색

공식 GPS 궤적과 계단 실측값은 확보하지 못했습니다. 교차로 사이의 연결은 영상에 맞춰 추정했습니다. 곡선으로 다듬은 지도 중심선의 수평 길이는 약 1.05km입니다. 지점 순서와 방위는 유지하고 수평 방향을 약 1.19배로 확대해 보도 거리와 맞췄습니다.

[Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)에서 추출한 지표면 높이는 출발지 약 2,100m, 구장 남쪽 약 1,985m입니다. 지형 격자로는 계단을 한 단씩 구분할 수 없습니다. 게임에서는 짧은 급경사와 계단참을 살리기 위해 출발점을 약 2,106m로 두고 구간별로 높이를 조정했습니다. 고도차 121m와 313단, 점프대 위치와 형상은 게임용 추정치입니다. 라이더는 가상의 27번 선수입니다.

도로 폭은 영상에 보이는 핸들, 관중, 펜스의 상대적 크기로 추정했습니다. 경사는 지도 표고와 계단참 위치를 참고해 구간별로 조정했습니다. 아래는 게임에서 사용하는 주행로 폭입니다. 도로 양쪽 인도와 외벽 사이의 전체 폭은 더 넓습니다.

| 코스상 위치 | 주행로 폭 |
| --- | --- |
| 4~62m 세르반테스 계단 | 1.56~1.78m |
| 240~276m 첫 연속 계단 | 1.46~1.72m |
| 306~345m 두 번째 연속 계단 | 1.42~1.68m |
| 593~619m 공원 옆 보행로 | 1.46~1.54m |
| 650~845m 큰길 | 5.26~5.96m |
| 891~1,100m 아라야네스 골목 | 2.36~2.94m |

각 계단 묶음의 평균 경사는 높이 차이를 수평 길이로 나누어 계산했습니다. 출발 후 4~12.5m 구간의 하강량은 4.47m로 약 52.6%입니다. 지도 지형만으로 계단 한 단의 높이까지 확인할 수 없으므로 실측 오차는 알 수 없습니다.

## 데이터와 라이선스

- 도로와 건물 윤곽 자료 © [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright). 배포한 OSM 기반 좌표 및 건물 데이터는 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 조건으로 이용할 수 있습니다. 기초 데이터는 data/survey.json의 buildings와 blender/route.py의 keys에 포함됩니다.
- Terrain Tiles was accessed on 2026-12-13 from [AWS Open Data](https://registry.opendata.aws/terrain-tiles/). Mapzen terrain data, including global GMTED2010 and SRTM data courtesy of the U.S. Geological Survey. Global ETOPO1 data courtesy of the U.S. National Oceanic and Atmospheric Administration. [Terrain data attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).
- Three.js와 Anton 글꼴의 저작권 및 라이선스는 vendor/LICENSE-three.txt와 vendor/LICENSE-Anton.txt에 있습니다. 실행 파일에도 동봉했습니다.

## 지형 참조 데이터 다시 만들기

배포된 JSON으로 재빌드할 때는 원본 다운로드가 필요 없습니다. 아래 파일들을 한 폴더에 준비하고 Pillow가 있는 Python 환경에서 `python3 tools/survey.py 해당폴더`를 실행하면 지도 참조 데이터를 다시 계산합니다.

- [OpenStreetMap XML](https://api.openstreetmap.org/api/0.6/map?bbox=-75.521,5.051,-75.505,5.071)을 manizales.osm으로 저장합니다.
- [Terrarium 타일](https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/4755/7961.png)은 14/4755/7961을 ManDem14.png, 12/1188/1990을 ManDem12.png, 12/1189/1990을 ManDem12e.png에 대응시킵니다. 10단계의 x가 296~297이고 y가 497~498인 네 타일은 Andes-x-y.png로 저장합니다.

## 실사 재질과 조명

[Poly Haven의 CC0 라이선스](https://polyhaven.com/license)로 공개된 1K 재질 이미지와 HDR 하늘을 사용했습니다. 제작자 이름은 사이트의 저작자 정보에서 가져왔습니다. 표면 위치에 따라 색, 요철 강도, 반복 크기와 오염 표현을 조정했습니다.

| 적용 대상 | 자료 | 제작자 |
| --- | --- | --- |
| 마모된 계단과 통로 | [Concrete Floor Worn 02](https://polyhaven.com/a/concrete_floor_worn_02) | Dimitrios Savva |
| 갈라진 차도 | [Asphalt 02](https://polyhaven.com/a/asphalt_02) | Rob Tuytel |
| 보행로와 점프대 | [Asphalt 04](https://polyhaven.com/a/asphalt_04) | Jenelle van Heerden, Sergej Majboroda |
| 물길과 옹벽 | [Concrete Moss](https://polyhaven.com/a/concrete_moss) | Rob Tuytel |
| 얼룩과 페인트 마모 | [Dirty Concrete](https://polyhaven.com/a/dirty_concrete) | Rob Tuytel |
| 칠한 외벽 | [Painted Plaster Wall](https://polyhaven.com/a/painted_plaster_wall) | Amal Kumar |
| 건물 하부와 보도 | [Terracotta Floor Tiles](https://polyhaven.com/a/terracotta_floor_tiles) | Dimitrios Savva |
| 벽돌 | [Brick Wall 11](https://polyhaven.com/a/brick_wall_11) | Rob Tuytel |
| 금속 셔터 | [Painted Metal Shutter](https://polyhaven.com/a/painted_metal_shutter) | Dario Barresi, Rico Cilliers, Charlotte Baglioni |
| 의류와 천막 | [Denim Fabric 03](https://polyhaven.com/a/denim_fabric_03) | colormass, Rico Cilliers |
| 축구장 잔디 | [Grass Ground](https://polyhaven.com/a/grass_ground) | Charlotte Baglioni |
| 가로수의 잎과 나무껍질 이미지 | [Jacaranda Tree](https://polyhaven.com/a/jacaranda_tree) | Rob Tuytel, Rico Cilliers |
| 흐린 하늘과 반사광 | [Kloofendal Overcast (Pure Sky)](https://polyhaven.com/a/kloofendal_overcast_puresky) | Greg Zaal |

나무는 Jacaranda Tree의 가지 색상과 잎 색상, 투명도 이미지를 자체 생성한 가지와 잎에 입혔습니다. 관중과 경기장 시설, 간판은 게임용으로 모델링했습니다.
