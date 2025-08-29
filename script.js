var juego = new Phaser.Game(370, 600, Phaser.CANVAS, 'bloque_juego');


var estadoInicio = {
    preload: function() {
        juego.load.image('pantallaInicio', 'img/inicioportada.jpg');
    },
    create: function() {
        var imagenFondo = juego.add.sprite(juego.world.centerX, juego.world.centerY, 'pantallaInicio');
        imagenFondo.anchor.setTo(0.5);
        var estiloTexto = { font: "14px Arial", fill: "#ffffff", align: "center" };
        var estiloPrompt = { font: "16px Arial", fill: "#ffffff", align: "center" };
        var textoCreador = juego.add.text(juego.world.centerX, 500, "Creado por: Kevin Cuadros Casanova", estiloTexto);
        textoCreador.anchor.setTo(0.5);
        var textoPrompt = juego.add.text(juego.world.centerX, 540, "Presiona 'Enter' para Jugar", estiloPrompt);
        textoPrompt.anchor.setTo(0.5);
        var teclaEnter = juego.input.keyboard.addKey(Phaser.Keyboard.ENTER);
        teclaEnter.onDown.addOnce(this.iniciarJuego, this);
    },
    iniciarJuego: function() {
        this.state.start('principal');
    }
};


var fondoJuego;
var personaje;
var teclaDerecha;
var teclaIzquierda;
var enemigos;
var balas;
var teclaDisparo;
var tiempoBala = 0;
var musicaFondo;
var sonidoExplosion;

var estadoPrincipal = {
    preload: function() {
        juego.load.image('fondo', 'img/bg.png');
        juego.load.spritesheet('animacion', 'img/spritesheet1.png', 256, 256);
        juego.load.spritesheet('enemigo', 'img/enemigo1.png');
        juego.load.image('laser', 'img/laser.png');

        juego.load.audio('musica', 'sounds/musicfondosonido.mp3');
        juego.load.audio('explosion', 'sounds/colisionsonido.mp3');
    },

    create: function() {
        fondoJuego = juego.add.tileSprite(0, 0, 370, 600, 'fondo');  
        
        musicaFondo = juego.add.audio('musica');
        musicaFondo.loop = true; 
        musicaFondo.play();      
        
        sonidoExplosion = juego.add.audio('explosion');

        balas = juego.add.group();
        balas.enableBody = true;
        balas.physicsBodyType = Phaser.Physics.ARCADE;
        balas.createMultiple(30, 'laser');
        balas.setAll('anchor.x', 0.5);
        balas.setAll('anchor.y', 1);
        balas.setAll('outOfBoundsKill', true);
        balas.setAll('checkWorldBounds', true);

        personaje = juego.add.sprite(juego.world.centerX, 500, 'animacion');
        personaje.anchor.setTo(0.5); 
        personaje.scale.setTo(0.6);
        personaje.animations.add('movimiento', [0, 1, 2, 3, 4], 10, true);
        juego.physics.arcade.enable(personaje); 
        
        teclaDerecha = juego.input.keyboard.addKey(Phaser.Keyboard.RIGHT);
        teclaIzquierda = juego.input.keyboard.addKey(Phaser.Keyboard.LEFT);
        teclaDisparo = juego.input.keyboard.addKey(Phaser.Keyboard.SPACEBAR);

        enemigos = juego.add.group();
        enemigos.enableBody = true;
        enemigos.physicsBodyType = Phaser.Physics.ARCADE;
        for (var y = 0; y < 3; y++) {
            for (var x = 0; x < 3; x++) {
                var enemig = enemigos.create(x * 50, y * 50, 'enemigo');
                enemig.anchor.setTo(0.5);
            }
        }
        enemigos.x = 100;
        enemigos.y = 150;
        var animacion = juego.add.tween(enemigos).to({
            x: 200
        }, 1000, Phaser.Easing.Linear.None, true, 0, 1000, true);
    },

    update: function() {
        fondoJuego.tilePosition.x -= 1;
        
        if (teclaDerecha.isDown) {
            personaje.x += 4; 
            personaje.animations.play('movimiento');
        } else if (teclaIzquierda.isDown) {
            personaje.x -= 4; 
            personaje.animations.play('movimiento');
        } else {
            personaje.animations.stop();
            personaje.frame = 0;
        }
        
        if (teclaDisparo.isDown) {
            this.disparar();
        }

        juego.physics.arcade.overlap(balas, enemigos, this.colision, null, this);
    },

    disparar: function() {
        if (juego.time.now > tiempoBala) {
            var bala = balas.getFirstExists(false);
            if (bala) {
                bala.reset(personaje.x, personaje.y - 50);
                bala.body.velocity.y = -400;
                tiempoBala = juego.time.now + 200;
            }
        }
    },

    colision: function(bala, enemigo) {
        sonidoExplosion.play();

        bala.kill();
        enemigo.kill();
    }
};

juego.state.add('inicio', estadoInicio);
juego.state.add('principal', estadoPrincipal);
juego.state.start('inicio');

