/* Tu nombre en japonés (katakana) o en búlgaro (cirílico). Se escribe por cómo suena:
   primero un diccionario revisado a mano y, si el nombre no está, reglas de pronunciación. */
(function (raiz) {
  'use strict';

  // nombre:katakana:búlgaro. Un hueco vacío significa que ahí aciertan las reglas.
  const DICCIONARIO = {
    es: 'leonor:レオノール|pilar:ピラール|eric:エリック:Ерик|erik:エリック:Ерик|erick:エリック:Ерик|jean:ジャン:Жан|jhonatan:ジョナタン:Джонатан|jeison:ジェイソン:Джейсън|yeison:ジェイソン:Джейсън|'
      + 'johana:ヨハナ:Йохана|johanna:ヨハナ:Йохана|yohana:ヨハナ:Йохана|johan:ヨハン:Йохан|yohan:ヨハン:Йохан|leidy:レイディ:Лейди|lady:レイディ:Лейди|chiara:キアラ:Киара|'
      + 'alessandro:アレッサンドロ:Алесандро|alessandra:アレッサンドラ:Алесандра|alessia:アレッシア:Алесия|matteo:マッテオ:Матео|nathan:ネイサン:Натан|ethan:イーサン:Итън|eithan:イーサン:Итън|'
      + 'jacob:ジェイコブ:Джейкъб|kylie:カイリー:Кайли|jared:ジャレド:Джаред|jayden:ジェイデン:Джейдън|joshua:ジョシュア:Джошуа|george:ジョージ:Джордж|james:ジェームズ:Джеймс|jack:ジャック:Джак|'
      + 'jimmy:ジミー:Джими|gina:ジーナ:Джина|britney:ブリトニー:Бритни|vanesa:バネッサ:Ванеса|vanessa:バネッサ:Ванеса|priscila:プリシラ|louis:ルイ:Луи|robert:ロバート:Робърт|richard:リチャード:Ричард|'
      + 'henry:ヘンリー:Хенри|harry:ハリー:Хари|charles:チャールズ:Чарлс|frank:フランク:Франк|freddy:フレディ:Фреди|eddy:エディ:Еди|'
      + 'hugo:ウーゴ|lucas:ルーカス|guadalupe:グアダルーペ|zoe:ゾエ:Зое|anna:アンナ:Анна|enzo:エンツォ:Енцо|estrella:エストレージャ|begoña:ベゴーニャ|isabel:イサベル|'
      + 'santiago::Сантяго|walter::Валтер|wilson:ウィルソン:Уилсън|jennifer:ジェニファー:Дженифър|jenifer:ジェニファー:Дженифър|jenny:ジェニー:Джени|jessica:ジェシカ:Джесика|jesica:ジェシカ:Джесика|yesica:ジェシカ:Джесика|'
      + 'brian:ブライアン:Брайън|bryan:ブライアン:Брайън|brayan:ブライアン:Брайън|dylan:ディラン:Дилън|xavier:シャビエル:Шавиер|xavi:シャビ:Шави|xabi:シャビ:Шаби|xiomara:シオマラ:Сиомара|giovanni:ジョバンニ:Джовани|giovanna:ジョバンナ:Джована|'
      + 'gianna:ジャンナ:Джана|gia:ジア:Джия|giulia:ジュリア:Джулия|charlotte:シャルロット:Шарлот|michelle:ミシェル:Мишел|michel:ミシェル:Мишел|nicole:ニコル:Никол|nicol:ニコル:Никол|denise:デニス:Денис|denisse:デニス:Денис|stephanie:ステファニー:Стефани|'
      + 'sharon:シャロン:Шарън|emily:エミリー:Емили|kimberly:キンバリー:Кимбърли|melanie:メラニー:Мелани|melany:メラニー:Мелани|ashley:アシュリー:Ашли|britany:ブリタニー:Британи|hannah:ハンナ:Хана|chloe:クロエ:Клоуи|sophie:ソフィー:Софи|'
      + 'elizabeth:エリザベス:Елизабет|elisabeth:エリザベス:Елизабет|scarlett:スカーレット:Скарлет|allison:アリソン:Алисън|alison:アリソン:Алисън|jacqueline:ジャクリーン:Жаклин|jonathan:ジョナタン:Джонатан|jonatan:ジョナタン:Джонатан|'
      + 'john:ジョン:Джон|jhon:ジョン:Джон|johnny:ジョニー:Джони|jordan:ジョーダン:Джордан|jeremy:ジェレミー:Джереми|justin:ジャスティン:Джъстин|jason:ジェイソン:Джейсън|steven:スティーブン:Стивън|stiven:スティーブン:Стивън|'
      + 'michael:マイケル:Майкъл|maikel:マイケル:Майкъл|nathalie:ナタリー:Натали|natalie:ナタリー:Натали|judith:ジュディット:Юдит|judit:ジュディット:Юдит|junior:ジュニオール:Жуниор|heidi:ハイディ:Хайди|aida:アイーダ:Аида|'
      + 'itzel:イツェル:Ицел|itziar:イツィアル:Ициар|jon:ヨン:Йон|jone:ヨネ:Йоне|joan:ジョアン:Жоан|jordi:ジョルディ:Жорди|gerard:ジェラルド:Жерард|gemma:ジェンマ:Жема|marc:マルク:Марк|laia:ライア:Лая|mireia:ミレイア:Мирея|biel:ビエル:Биел|william:ウィリアム:Уилям|edison:エディソン:Едисън|anthony:アンソニー:Антъни|deborah:デボラ:Дебора|ruth:ルース:Рут|noah:ノア:Ноа|liam:リアム:Лиам|ian:イアン:Иан|jeanette:ジャネット:Жанет',
    en: 'taylor:テイラー:Тейлър|brooke:ブルック:Брук|jayden:ジェイデン:Джейдън|jordan:ジョーダン:Джордан|tiffany:ティファニー:Тифани|courtney:コートニー:Кортни|kayla:ケイラ:Кейла|lauren:ローレン:Лорън|'
      + 'alyssa:アリッサ:Алиса|danielle:ダニエル:Даниел|brittany:ブリトニー:Бритни|vanessa:バネッサ:Ванеса|christina:クリスティーナ:Кристина|angela:アンジェラ:Анджела|melissa:メリッサ:Мелиса|kelly:ケリー:Кели|'
      + 'crystal:クリスタル:Кристал|erin:エリン:Ерин|andrea:アンドレア:Андреа|hailey:ヘイリー:Хейли|nora:ノラ:Нора|ellie:エリー:Ели|riley:ライリー:Райли|zoey:ゾーイ:Зоуи|audrey:オードリー:Одри|'
      + 'savannah:サバンナ:Савана|caroline:キャロライン:Каролайн|allison:アリソン:Алисън|eleanor:エレノア:Елинор|gabriella:ガブリエラ:Габриела|willow:ウィロー:Уилоу|isla:アイラ:Айла|freya:フレイヤ:Фрея|'
      + 'poppy:ポピー:Попи|daisy:デイジー:Дейзи|phoebe:フィービー:Фийби|jasmine:ジャスミン:Жасмин|kimberly:キンバリー:Кимбърли|deborah:デボラ:Дебора|donna:ドナ:Дона|sharon:シャロン:Шарън|cynthia:シンシア:Синтия|'
      + 'brenda:ブレンダ:Бренда|pamela:パメラ:Памела|virginia:バージニア:Вирджиния|maria:マリア:Мария|martha:マーサ:Марта|joyce:ジョイス:Джойс|tina:ティナ:Тина|monica:モニカ:Моника|veronica:ベロニカ:Вероника|'
      + 'teresa:テレサ:Тереза|gloria:グロリア:Глория|anne:アン:Ан|ann:アン:Ан|marie:マリー:Мари|'
      + 'austin:オースティン:Остин|cameron:キャメロン:Камерън|hunter:ハンター:Хънтър|aaron:アーロン:Арън|adrian:エイドリアン:Ейдриън|ian:イアン:Иън|carter:カーター:Картър|caleb:ケイレブ:Кейлъб|'
      + 'gabriel:ガブリエル:Габриел|julian:ジュリアン:Джулиан|josh:ジョシュ:Джош|victor:ビクター:Виктор|vincent:ビンセント:Винсънт|bruce:ブルース:Брус|douglas:ダグラス:Дъглас|dennis:デニス:Денис|'
      + 'jerry:ジェリー:Джери|gregory:グレゴリー:Грегъри|greg:グレッグ:Грег|jeffrey:ジェフリー:Джефри|jeff:ジェフ:Джеф|kenneth:ケネス:Кенет|ken:ケン:Кен|ronald:ロナルド:Роналд|donald:ドナルド:Доналд|'
      + 'timothy:ティモシー:Тимъти|tim:ティム:Тим|larry:ラリー:Лари|raymond:レイモンド:Реймънд|walter:ウォルター:Уолтър|arthur:アーサー:Артър|albert:アルバート:Албърт|archie:アーチー:Арчи|oscar:オスカー:Оскар|'
      + 'finn:フィン:Фин|theo:セオ:Тео|freddie:フレディ:Фреди|blake:ブレイク:Блейк|chase:チェイス:Чейс|cole:コール:Коул|travis:トラビス:Травис|derek:デレク:Дерек|keith:キース:Кийт|roger:ロジャー:Роджър|'
      + 'craig:クレイグ:Крейг|marcus:マーカス:Маркъс|carlos:カルロス:Карлос|juan:フアン:Хуан|jose:ホセ:Хосе|luis:ルイス:Луис|antonio:アントニオ:Антонио|miguel:ミゲル:Мигел|diego:ディエゴ:Диего|jesus:ヘスス:Хесус|'
      + 'dave:デイブ:Дейв|will:ウィル:Уил|steve:スティーブ:Стийв|rob:ロブ:Роб|tony:トニー:Тони|andy:アンディ:Анди|jim:ジム:Джим|jimmy:ジミー:Джими|'
      + 'emma:エマ:Ема|olivia:オリビア:Оливия|ava:エイバ:Ейва|sophia:ソフィア:София|sofia:ソフィア:София|isabella:イザベラ:Изабела|mia:ミア:Мия|charlotte:シャーロット:Шарлот|amelia:アメリア:Амелия|evelyn:エブリン:Евелин|abigail:アビゲイル:Абигейл|'
      + 'emily:エミリー:Емили|elizabeth:エリザベス:Елизабет|ella:エラ:Ела|grace:グレース:Грейс|chloe:クロエ:Клоуи|victoria:ビクトリア:Виктория|lily:リリー:Лили|hannah:ハンナ:Хана|sarah:サラ:Сара|sara:サラ:Сара|anna:アンナ:Анна|lucy:ルーシー:Луси|'
      + 'alice:アリス:Алис|rose:ローズ:Роуз|ruby:ルビー:Руби|jessica:ジェシカ:Джесика|jennifer:ジェニファー:Дженифър|ashley:アシュリー:Ашли|amanda:アマンダ:Аманда|samantha:サマンサ:Саманта|katherine:キャサリン:Катрин|catherine:キャサリン:Катрин|kate:ケイト:Кейт|'
      + 'rachel:レイチェル:Рейчъл|rebecca:レベッカ:Ребека|laura:ローラ:Лора|julia:ジュリア:Джулия|megan:メーガン:Меган|nicole:ニコール:Никол|michelle:ミシェル:Мишел|amy:エイミー:Ейми|claire:クレア:Клеър|zoe:ゾーイ:Зоуи|molly:モリー:Моли|mary:メアリー:Мери|'
      + 'linda:リンダ:Линда|susan:スーザン:Сюзън|karen:カレン:Карън|nancy:ナンシー:Нанси|lisa:リサ:Лиса|barbara:バーバラ:Барбара|margaret:マーガレット:Маргарет|sandra:サンドラ:Сандра|stephanie:ステファニー:Стефани|heather:ヘザー:Хедър|natalie:ナタリー:Натали|'
      + 'madison:マディソン:Мадисън|harper:ハーパー:Харпър|luna:ルナ:Луна|aria:アリア:Ария|layla:レイラ:Лейла|scarlett:スカーレット:Скарлет|violet:バイオレット:Вайълет|hazel:ヘイゼル:Хейзъл|aurora:オーロラ:Аврора|stella:ステラ:Стела|maya:マヤ:Мая|naomi:ナオミ:Наоми|'
      + 'eva:エバ:Ева|ivy:アイビー:Айви|sophie:ソフィー:Софи|holly:ホリー:Холи|james:ジェームズ:Джеймс|john:ジョン:Джон|robert:ロバート:Робърт|michael:マイケル:Майкъл|william:ウィリアム:Уилям|david:デイビッド:Дейвид|richard:リチャード:Ричард|'
      + 'joseph:ジョセフ:Джоузеф|thomas:トーマス:Томас|charles:チャールズ:Чарлс|christopher:クリストファー:Кристофър|daniel:ダニエル:Даниел|matthew:マシュー:Матю|anthony:アンソニー:Антъни|mark:マーク:Марк|steven:スティーブン:Стивън|stephen:スティーブン:Стивън|'
      + 'paul:ポール:Пол|andrew:アンドリュー:Андрю|joshua:ジョシュア:Джошуа|kevin:ケビン:Кевин|brian:ブライアン:Брайън|ryan:ライアン:Райън|george:ジョージ:Джордж|edward:エドワード:Едуард|jacob:ジェイコブ:Джейкъб|nicholas:ニコラス:Никълъс|eric:エリック:Ерик|'
      + 'jonathan:ジョナサン:Джонатан|justin:ジャスティン:Джъстин|scott:スコット:Скот|brandon:ブランドン:Брандън|benjamin:ベンジャミン:Бенджамин|samuel:サミュエル:Самюъл|alexander:アレクサンダー:Александър|jack:ジャック:Джак|henry:ヘンリー:Хенри|'
      + 'oliver:オリバー:Оливър|liam:リアム:Лиам|noah:ノア:Ноа|lucas:ルーカス:Лукас|ethan:イーサン:Итън|logan:ローガン:Логан|mason:メイソン:Мейсън|elijah:イライジャ:Илайджа|aiden:エイデン:Ейдън|leo:レオ:Лео|luke:ルーク:Люк|adam:アダム:Адам|harry:ハリー:Хари|'
      + 'charlie:チャーリー:Чарли|max:マックス:Макс|sam:サム:Сам|ben:ベン:Бен|tom:トム:Том|peter:ピーター:Питър|patrick:パトリック:Патрик|sean:ショーン:Шон|tyler:タイラー:Тайлър|nathan:ネイサン:Нейтън|jason:ジェイソン:Джейсън|dylan:ディラン:Дилън|'
      + 'owen:オーウェン:Оуен|theodore:セオドア:Тиодор|simon:サイモン:Саймън|philip:フィリップ:Филип|alex:アレックス:Алекс|chris:クリス:Крис|mike:マイク:Майк|jake:ジェイク:Джейк|kyle:カイル:Кайл|zachary:ザカリー:Закари|connor:コナー:Конър|isaac:アイザック:Айзък|'
      + 'ruth:ルース:Рут|wendy:ウェンディ:Уенди|beth:ベス:Бет|heath:ヒース:Хийт|dorothy:ドロシー:Дороти|smith:スミス:Смит|johnson:ジョンソン:Джонсън|williams:ウィリアムズ:Уилямс|brown:ブラウン:Браун|jones:ジョーンズ:Джоунс|miller:ミラー:Милър|davis:デイビス:Дейвис|'
      + 'wilson:ウィルソン:Уилсън|anderson:アンダーソン:Андерсън|jackson:ジャクソン:Джаксън|white:ホワイト:Уайт|martin:マーティン:Мартин|lee:リー:Лий|thompson:トンプソン:Томпсън|walker:ウォーカー:Уокър|young:ヤング:Йънг|king:キング:Кинг|wright:ライト:Райт|green:グリーン:Грийн|'
      + 'baker:ベイカー:Бейкър|adams:アダムス:Адамс|hall:ホール:Хол|clark:クラーク:Кларк|lewis:ルイス:Луис|robinson:ロビンソン:Робинсън|harris:ハリス:Харис|moore:ムーア:Мур|hill:ヒル:Хил|roberts:ロバーツ:Робъртс|evans:エバンス:Евънс|campbell:キャンベル:Кембъл|'
      + 'phillips:フィリップス:Филипс|turner:ターナー:Търнър|parker:パーカー:Паркър|collins:コリンズ:Колинс|edwards:エドワーズ:Едуардс|stewart:スチュワート:Стюарт|morris:モリス:Морис|cook:クック:Кук|rogers:ロジャース:Роджърс|cooper:クーパー:Купър|ward:ウォード:Уорд|bell:ベル:Бел|'
      + 'howard:ハワード:Хауърд|cox:コックス:Кокс|richardson:リチャードソン:Ричардсън|wood:ウッド:Ууд|watson:ワトソン:Уотсън|bennett:ベネット:Бенет|gray:グレイ:Грей|hughes:ヒューズ:Хюз|price:プライス:Прайс|long:ロング:Лонг|foster:フォスター:Фостър|ross:ロス:Рос|'
      + 'powell:パウエル:Пауъл|butler:バトラー:Бътлър|'
      + 'dan:ダン:Дан|nick:ニック:Ник|matt:マット:Мат|jenny:ジェニー:Джени|jane:ジェーン:Джейн|joe:ジョー:Джо|bob:ボブ:Боб|bill:ビル:Бил|carl:カール:Карл|frank:フランク:Франк|gary:ゲイリー:Гари|helen:ヘレン:Хелън|diana:ダイアナ:Даяна|julie:ジュリー:Джули',
    fr: 'eloise:エロイーズ|gaelle:ガエル|maelys:マエリス|maelle:マエル|lucie:リュシー|noemie:ノエミー|gaspard:ガスパール|augustin:オーギュスタン|solene:ソレーヌ|louane:ルアンヌ|timeo:ティメオ|yanis:ヤニス|'
      + 'aurelien:オレリアン|clementine:クレマンティーヌ|josephine:ジョゼフィーヌ|edouard:エドゥアール|marion:マリオン|bertrand:ベルトラン|matheo:マテオ|rayan:ラヤン|mohamed:モハメド|lilou:リルー|'
      + 'ophelie:オフェリー|estelle:エステル|sylvie:シルヴィー|monique:モニク|brigitte:ブリジット|francoise:フランソワーズ|jacqueline:ジャクリーヌ|anne:アンヌ|veronique:ヴェロニク|dominique:ドミニク|'
      + 'corinne:コリンヌ|muriel:ミュリエル|yves:イヴ|yvonne:イヴォンヌ|serge:セルジュ|gilles:ジル|didier:ディディエ|gerald:ジェラルド|herve:エルヴェ|xavier:グザヴィエ|yannick:ヤニック|jeremy:ジェレミー|'
      + 'jeremie:ジェレミー|jonathan:ジョナタン|anthony:アントニー|dylan:ディラン|jordan:ジョルダン|marius:マリユス|oscar:オスカル|felix:フェリックス|max:マックス|leon:レオン|eliott:エリオット|liam:リアム|'
      + 'maelie:マエリー|mia:ミア|olivia:オリヴィア|elena:エレナ|ana:アナ|maria:マリア|sofia:ソフィア|amelie:アメリー|'
      + 'emma:エマ|louise:ルイーズ|jade:ジャド|alice:アリス|chloe:クロエ|lea:レア|manon:マノン|ines:イネス|camille:カミーユ|lina:リナ|lena:レナ|zoe:ゾエ|juliette:ジュリエット|sarah:サラ|sara:サラ|eva:エヴァ|lola:ロラ|rose:ローズ|anna:アンナ|ambre:アンブル|mila:ミラ|'
      + 'julia:ジュリア|lou:ルー|agathe:アガット|jeanne:ジャンヌ|romane:ロマーヌ|clara:クララ|charlotte:シャルロット|marie:マリー|margaux:マルゴー|margot:マルゴー|elise:エリーズ|nina:ニナ|anais:アナイス|pauline:ポーリーヌ|mathilde:マチルド|clemence:クレマンス|'
      + 'justine:ジュスティーヌ|marine:マリーヌ|laura:ローラ|oceane:オセアンヌ|melanie:メラニー|celine:セリーヌ|sophie:ソフィー|julie:ジュリー|aurelie:オレリー|emilie:エミリー|caroline:カロリーヌ|isabelle:イザベル|nathalie:ナタリー|catherine:カトリーヌ|christine:クリスティーヌ|'
      + 'sandrine:サンドリーヌ|stephanie:ステファニー|valerie:ヴァレリー|virginie:ヴィルジニー|elodie:エロディー|audrey:オドレー|claire:クレール|helene:エレーヌ|amandine:アマンディーヌ|laetitia:レティシア|delphine:デルフィーヌ|victoire:ヴィクトワール|adele:アデル|iris:イリス|'
      + 'gabriel:ガブリエル|leo:レオ|raphael:ラファエル|louis:ルイ|arthur:アルチュール|jules:ジュール|adam:アダム|lucas:リュカ|hugo:ユーゴ|nathan:ナタン|enzo:エンゾ|paul:ポール|tom:トム|noah:ノア|theo:テオ|ethan:エタン|mathis:マティス|thomas:トマ|nolan:ノラン|'
      + 'antoine:アントワーヌ|maxime:マクシム|alexandre:アレクサンドル|nicolas:ニコラ|pierre:ピエール|julien:ジュリアン|clement:クレマン|benjamin:バンジャマン|quentin:カンタン|guillaume:ギヨーム|francois:フランソワ|baptiste:バティスト|valentin:ヴァランタン|victor:ヴィクトール|'
      + 'simon:シモン|martin:マルタン|remi:レミ|jerome:ジェローム|sebastien:セバスチャン|christophe:クリストフ|philippe:フィリップ|olivier:オリヴィエ|david:ダヴィッド|vincent:ヴァンサン|eric:エリック|laurent:ローラン|frederic:フレデリック|patrick:パトリック|alain:アラン|'
      + 'bruno:ブリュノ|jean:ジャン|jacques:ジャック|michel:ミシェル|michele:ミシェル|andre:アンドレ|mathieu:マチュー|matthieu:マチュー|romain:ロマン|florian:フロリアン|kevin:ケヴィン|loic:ロイック|damien:ダミアン|cedric:セドリック|fabien:ファビアン|thierry:ティエリー|'
      + 'pascal:パスカル|daniel:ダニエル|bernard:ベルナール|gerard:ジェラール|henri:アンリ|georges:ジョルジュ|marcel:マルセル|robert:ロベール|rene:ルネ|luc:リュック|marc:マルク|yann:ヤン|axel:アクセル|sacha:サシャ|evan:エヴァン|robin:ロバン|alexis:アレクシ|samuel:サミュエル',
  };
  const TABLAS = {};
  for (const [lengua, texto] of Object.entries(DICCIONARIO)) {
    TABLAS[lengua] = Object.fromEntries(texto.split('|').map((x) => { const [n, ja, bg] = x.split(':'); return [n, { ja: ja || '', bg: bg || '' }]; }));
  }
  const clave = (s) => s.toLowerCase().replace(/ñ/g, '1').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/1/g, 'ñ');

  /* Letras → sonidos. x = jota o hache aspirada, S = sh, C = ch, N = ñ, L = ll, J = dj, K = ks,
     I/U = i/u con tilde (no hacen diptongo), Y = la u francesa, T = la th inglesa. */
  const ES = [[/^chr/, 'kr'], [/^ch/, 'C'], [/^sh/, 'S'], [/^ph/, 'f'], [/^th/, 't'], [/^c?k/, 'k'], [/^qu(?=[eiéí])/, 'k'], [/^q/, 'k'],
    [/^gu(?=[eiéí])/, 'g'], [/^gü/, 'gu'], [/^g(?=[eiéíy])/, 'x'], [/^c(?=[eiéíy])/, 's'], [/^c/, 'k'], [/^z/, 's'], [/^j/, 'x'], [/^x(?=$|[^aeiouáéíóú])/, 'K'], [/^x/, 'K'],
    [/^ll/, 'L'], [/^ñ/, 'N'], [/^h/, ''], [/^y(?=[aeiouáéíóú])/, 'y'], [/^y/, 'i'], [/^í/, 'I'], [/^ú/, 'U']];
  const EN = [[/^chr/, 'kr'], [/^t?ch/, 'C'], [/^sh/, 'S'], [/^ph/, 'f'], [/^th/, 'T'], [/^c?k/, 'k'], [/^qu/, 'kw'], [/^ey$|^ie$|^y$/, 'i-'], [/^ee|^ea/, 'i'], [/^a[iy]/, 'ei'], [/^oo/, 'u'], [/^e$/, ''],
    [/^g(?=[eiy])/, 'J'], [/^c(?=[eiy])/, 's'], [/^c/, 'k'], [/^j/, 'J'], [/^x/, 'K'], [/^h(?=[aeiouy])/, 'x'], [/^h/, ''], [/^y(?=[aeiou])/, 'y'], [/^y/, 'i']];
  const FR = [[/^e?au/, 'o'], [/^ou/, 'u'], [/^oi/, 'ua'], [/^ch/, 'S'], [/^ph/, 'f'], [/^th/, 't'], [/^qu/, 'k'], [/^gn/, 'N'], [/^ille$/, 'iy'], [/^ie$/, 'i-'], [/^ine$/, 'i-H'], [/^[eè]ne$/, 'e-H'], [/^n+e$/, 'H'], [/^í/, 'I'], [/^(ain|ein|in|im|un|en|em|an|am)(?=$|[^aeiouyéèêhnm])/, 'an'],
    [/^(on|om)(?=$|[^aeiouyéèêhnm])/, 'on'], [/^gu(?=[eiyéèê])/, 'g'], [/^g(?=[eiyéèê])/, 'J'], [/^j/, 'J'], [/^(ç|c(?=[eiyéèê]))/, 's'], [/^c?k|^c/, 'k'], [/^[éèêë]|^e(?=.)|^ai|^ei/, 'e'], [/^e$/, ''],
    [/^[stdxzp]$/, ''], [/^x/, 'K'], [/^h/, ''], [/^y(?=[aeiou])/, 'y'], [/^y/, 'i'], [/^u/, 'Y']];

  function sonidos(palabra, lengua) {
    let s = palabra.toLowerCase().normalize('NFC');
    if (lengua === 'es') {
      if (!/strella$/.test(s)) s = s.replace(/ell([ao])$/, 'el$1');
      s = s.replace(/^x(?=[ei])/, 'j');
    }
    if (lengua === 'fr') s = s.replace(/([aeiouyéè])s(?=[aeiouyéè])/g, '$1z').replace(/ï/g, 'í').replace(/î/g, 'i').replace(/ô/g, 'o').replace(/â|à/g, 'a').replace(/û|ü/g, 'u');
    const reglas = { es: ES, en: EN, fr: FR }[lengua];
    let r = '';
    for (let i = 0; i < s.length;) {
      const resto = s.slice(i), regla = reglas.find(([x]) => x.test(resto));
      let sonido, largo = 1;
      if (regla) { sonido = regla[1]; largo = resto.match(regla[0])[0].length; } else sonido = clave(resto[0]).replace(/[^a-z]/g, '');
      i += Math.max(1, largo);
      if (sonido && !(sonido.length === 1 && sonido === r.slice(-1) && !/[aeiou]/.test(sonido))) r += sonido;  // «nn» → n
    }
    return r;
  }

  const VOCAL = 'aiueo';
  const FILAS = {
    '': 'ア イ ウ エ オ ユ', k: 'カ キ ク ケ コ キュ', g: 'ガ ギ グ ゲ ゴ ギュ', s: 'サ シ ス セ ソ シュ', z: 'ザ ジ ズ ゼ ゾ ジュ', t: 'タ ティ トゥ テ ト テュ', d: 'ダ ディ ドゥ デ ド デュ', n: 'ナ ニ ヌ ネ ノ ニュ',
    x: 'ハ ヒ フ ヘ ホ ヒュ', b: 'バ ビ ブ ベ ボ ビュ', v: 'バ ビ ブ ベ ボ ビュ', p: 'パ ピ プ ペ ポ ピュ', m: 'マ ミ ム メ モ ミュ', r: 'ラ リ ル レ ロ リュ', l: 'ラ リ ル レ ロ リュ', y: 'ヤ イ ユ イェ ヨ ユ', w: 'ワ ウィ ウ ウェ ウォ ウ',
    f: 'ファ フィ フ フェ フォ フュ', C: 'チャ チ チュ チェ チョ チュ', S: 'シャ シ シュ シェ ショ シュ', J: 'ジャ ジ ジュ ジェ ジョ ジュ', N: 'ニャ ニ ニュ ニェ ニョ ニュ', L: 'ジャ ジ ジュ ジェ ジョ ジュ', T: 'サ シ ス セ ソ シュ',
  };
  const SUELTA = { k: 'ク', g: 'グ', s: 'ス', z: 'ズ', t: 'ト', d: 'ド', n: 'ン', x: 'フ', b: 'ブ', v: 'ブ', p: 'プ', m: 'ム', r: 'ル', l: 'ル', y: 'イ', w: 'ウ', f: 'フ', C: 'チ', S: 'シュ', J: 'ジ', N: 'ン', L: 'ル', T: 'ス', K: 'ックス', '-': 'ー', H: 'ヌ' };

  function katakana(so) {
    let r = '';
    const fila = (c, v) => FILAS[c].split(' ')[v === 'Y' ? 5 : VOCAL.indexOf(v.toLowerCase())];
    for (let i = 0; i < so.length; i++) {
      const c = so[i], sig = so[i + 1] || '';
      if (/[aiueoIUY]/.test(c)) r += fila('', c);
      else if (c === 'K' && /[aiueoIUY]/.test(sig)) { r += 'ク' + fila('s', sig); i++; }
      else if (/[aiueoIUY]/.test(sig)) { r += fila(c, sig); i++; }
      else if (c === 'm' && /[bpv]/.test(sig)) r += 'ン';
      else r += SUELTA[c] || '';
    }
    return r;
  }

  const LETRA = { a: 'а', b: 'б', d: 'д', e: 'е', f: 'ф', g: 'г', i: 'и', I: 'и', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', r: 'р', s: 'с', t: 'т', u: 'у', U: 'у', v: 'в', w: 'у', x: 'х', z: 'з', y: 'й', C: 'ч', S: 'ш', J: 'дж', K: 'кс', N: 'н', L: 'л', T: 'т', Y: 'ю' };
  function cirilico(so) {
    let r = '';
    const vocal = (c) => /[aeiouIU]/.test(c || '');
    for (let i = 0; i < so.length; i++) {
      const c = so[i], a = so[i - 1], b = so[i + 1];
      const blanda = c === 'y' || (c === 'i' && vocal(a) && vocal(b));                     // Maya, Maia → Мая
      if (blanda && /[aueo]/.test(b || '')) { r += { a: 'я', u: 'ю', e: a && c === 'i' ? 'е' : 'йе', o: 'йо' }[b]; i++; }
      else if (/[LN]/.test(c) && /[aou]/.test(b || '')) { r += LETRA[c] + { a: 'я', o: 'ьо', u: 'ю' }[b]; i++; }
      else if (/[iI]/.test(c) && b === 'a' && i + 2 === so.length) { r += 'ия'; i++; }     // María → Мария
      else if (c === 'i' && /[aeo]/.test(a || '')) r += 'й';                                // Aitana → Айтана
      else r += LETRA[c] || '';
    }
    return r.charAt(0).toUpperCase() + r.slice(1);
  }

  const RO = {};
  ('ア a イ i ウ u エ e オ o カ ka キ ki ク ku ケ ke コ ko ガ ga ギ gi グ gu ゲ ge ゴ go サ sa シ shi ス su セ se ソ so ザ za ジ ji ズ zu ゼ ze ゾ zo タ ta チ chi ツ tsu テ te ト to ダ da デ de ド do '
    + 'ナ na ニ ni ヌ nu ネ ne ノ no ハ ha ヒ hi フ fu ヘ he ホ ho バ ba ビ bi ブ bu ベ be ボ bo パ pa ピ pi プ pu ペ pe ポ po マ ma ミ mi ム mu メ me モ mo ヤ ya ユ yu ヨ yo ラ ra リ ri ル ru レ re ロ ro ワ wa ン n ヴ vu '
    + 'キャ kya キュ kyu キョ kyo ギャ gya ギュ gyu ギョ gyo シャ sha シュ shu シェ she ショ sho ジャ ja ジュ ju ジェ je ジョ jo チャ cha チュ chu チェ che チョ cho ティ ti トゥ tu テュ tyu ディ di ドゥ du デュ dyu ツァ tsa ツィ tsi ツェ tse ツォ tso '
    + 'ニャ nya ニュ nyu ニェ nye ニョ nyo ヒュ hyu ビュ byu ピュ pyu ミュ myu リュ ryu ファ fa フィ fi フェ fe フォ fo フュ fyu ヴァ va ヴィ vi ヴェ ve ヴォ vo ヴュ vyu ウィ wi ウェ we ウォ wo イェ ye ヤ ya').split(' ').forEach((x, i, l) => { if (i % 2 === 0) RO[x] = l[i + 1]; });

  /** «カルロス» → [['カ','ka'],['ル','ru'],['ロ','ro'],['ス','su']]. La raya alarga la vocal y la ッ dobla la consonante. */
  function trozosKana(kana) {
    const r = [];
    for (let i = 0; i < kana.length;) {
      let t = '', doble = false;
      if (kana[i] === 'ッ') { doble = true; t = 'ッ'; i++; }
      const par = kana.slice(i, i + 2), uno = kana[i] || '', k = RO[par] ? par : uno;
      let l = RO[k] || '';
      i += k.length || 1; t += k;
      if (doble && l) l = (l.startsWith('ch') ? 't' : l[0]) + l;
      if (kana[i] === 'ー') { t += 'ー'; i++; l = l.replace(/[aiueo]$/, (v) => 'āīūēō'['aiueo'.indexOf(v)]); }
      r.push([t, l]);
    }
    return r;
  }

  /** El nombre entero. `lengua`: la del nombre (es, en, fr). `destino`: ja o bg. */
  function nombre(texto, lengua, destino) {
    const limpio = texto.normalize('NFC').replace(/[^\p{Script=Latin}\s-]/gu, '').trim().slice(0, 40);
    if (!limpio) return null;
    const tabla = TABLAS[lengua] || {};
    let seguro = true;
    const partes = limpio.split(/[\s-]+/).filter(Boolean).map((p) => {
      const ficha = tabla[clave(p)];
      if (ficha && ficha[destino]) return ficha[destino];
      if (!ficha && lengua !== 'es') seguro = false;
      return destino === 'ja' ? katakana(sonidos(p, lengua)) : cirilico(sonidos(p, lengua));
    }).filter(Boolean);
    if (!partes.length) return null;
    const trozos = partes.map((p) => (destino === 'ja' ? trozosKana(p) : [...p].map((l) => [l, ''])));
    return {
      texto: partes.join(destino === 'ja' ? '・' : ' '), trozos: trozos.flat(), seguro,
      lectura: destino === 'ja' ? trozos.map((t) => { let s = ''; t.forEach(([k, l], i) => { const antes = i ? t[i - 1][0] : ''; s += (antes === 'ン' && /^[aiueoyāīūēō]/.test(l) ? "'" : '') + l; }); return s; }).join(' ') : '',
    };
  }

  raiz.RivalWordNombres = { nombre, sonidos, trozosKana };
}(typeof globalThis !== 'undefined' ? globalThis : this));
