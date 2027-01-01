"""The food in Best Before, modelled and rendered with Blender 5.3. Made by Cagri Yildirim. MIT License.
blender -b --factory-startup --python food.py -- jam,jam_bad,jar_empty 480 80 /absolute/output/folder
Names: jam honey bottle tin tub carton cheese tomato lemon (add _bad for mould), jar_empty tin_empty bottle_empty"""
import bpy,sys,math,random,bmesh
from mathutils import Vector,noise
args=sys.argv[sys.argv.index('--')+1:]; names=args[0].split(','); RES=int(args[1]); SPP=int(args[2])
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def mat(name,color,rough=.4,metal=0,trans=0,ior=1.45,sss=0,coat=0,spec=.5):
    m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];i=p.inputs
    i['Base Color'].default_value=(*color,1);i['Roughness'].default_value=rough;i['Metallic'].default_value=metal;i['Transmission Weight'].default_value=trans;i['IOR'].default_value=ior
    i['Subsurface Weight'].default_value=sss;i['Subsurface Radius'].default_value=(.1,.05,.03);i['Coat Weight'].default_value=coat;i['Specular IOR Level'].default_value=spec;return m
def glow(m,k):
    i=m.node_tree.nodes['Principled BSDF'].inputs;i['Emission Color'].default_value=(1,.98,.93,1);i['Emission Strength'].default_value=k;return m
def bump(m,scale,strength,detail=4):
    t=m.node_tree;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=detail;c=t.nodes.new('ShaderNodeTexCoord');b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=strength;b.inputs['Distance'].default_value=.03
    t.links.new(c.outputs['Object'],n.inputs['Vector']);t.links.new(n.outputs['Fac'],b.inputs['Height']);t.links.new(b.outputs['Normal'],t.nodes['Principled BSDF'].inputs['Normal'])
def vary(m,a,b,scale):
    t=m.node_tree;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;c=t.nodes.new('ShaderNodeTexCoord');r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(*a,1);r.color_ramp.elements[1].color=(*b,1);r.color_ramp.elements[0].position=.35;r.color_ramp.elements[1].position=.65
    t.links.new(c.outputs['Object'],n.inputs['Vector']);t.links.new(n.outputs['Fac'],r.inputs['Fac']);t.links.new(r.outputs['Color'],t.nodes['Principled BSDF'].inputs['Base Color'])
def obj(name,me,m,angle=40):
    o=bpy.data.objects.new(name,me);sc.collection.objects.link(o);me.materials.append(m)
    for p in me.polygons:p.use_smooth=True
    bpy.context.view_layer.objects.active=o;o.select_set(True)
    try:bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))
    except Exception as e:print(e)
    o.select_set(False);return o
def fillet(pts,step=.03):
    out=[]
    for a,b in zip(pts,pts[1:]):
        n=max(1,int(math.dist(a,b)/step));out+=[(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n) for k in range(n)]
    return out+[pts[-1]]
def rnd(pts,r=.04,k=5):
    """round the corners of a polyline"""
    o=[pts[0]]
    for a,b,c in zip(pts,pts[1:],pts[2:]):
        A,B,C=map(lambda q:Vector((*q,0)),(a,b,c));d=min(r,(A-B).length*.45,(C-B).length*.45);p=B+(A-B).normalized()*d;q=B+(C-B).normalized()*d
        for i in range(k+1):
            t=i/k;v=p*(1-t)**2+B*2*t*(1-t)+q*t*t;o.append((v.x,v.y))
    return o+[pts[-1]]
def lathe(name,pts,m,seg=128,dense=False,angle=40):
    if dense:pts=fillet(pts)
    bm=bmesh.new();rings=[]
    for r,z in pts:
        rings.append([bm.verts.new((0,0,z))] if r<1e-5 else [bm.verts.new((r*math.cos(2*math.pi*i/seg),r*math.sin(2*math.pi*i/seg),z)) for i in range(seg)])
    for a,b in zip(rings,rings[1:]):
        for i in range(seg):
            j=(i+1)%seg
            if len(a)==1 and len(b)==1:break
            f=[a[0],b[j],b[i]] if len(a)==1 else [a[i],a[j],b[0]] if len(b)==1 else [a[i],a[j],b[j],b[i]]
            bm.faces.new(f)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();return obj(name,me,m,angle)
GLASS=lambda:mat('glass',(.97,1,.99),.02,trans=1,ior=1.47)
STEEL=lambda:mat('steel',(.72,.73,.74),.28,metal=1)
def shell(R,H,neck,nr,t=.035):
    """outer profile then inner profile of a glass vessel"""
    out=rnd([(0,0),(R,0),(R,H),(nr,H+neck*.45),(nr,H+neck)],.1,8);inn=rnd([(nr-t,H+neck),(nr-t,H+neck*.45),(R-t,H-.02),(R-t,t*1.6),(0,t*1.6)],.1,8);return out+inn
def jar(kind,empty=False):
    R,H=(.43,.86) if kind=='jam' else (.38,1.0)
    lathe('glass',shell(R,H,.2,R*.84),GLASS());L=[]
    if not empty:
        c=(.42,.012,.02) if kind=='jam' else (.8,.33,.02);m=mat('fill',c,.12,trans=.35 if kind=='jam' else .75,ior=1.36,sss=.2);r=R-.032;top=H*.9
        L.append(lathe('fill',rnd([(0,.05),(r,.05),(r,top),(0,top)],.06),m,dense=True))
        if kind=='jam':
            vary(m,(.5,.015,.02),(.2,.004,.012),5)
        nr=R*.84;lm=mat('lid',(.85,.86,.85) if kind=='jam' else (.78,.6,.25),.3,metal=1);pts=rnd([(nr+.045,H+.05),(nr+.05,H+.06),(nr+.05,H+.24),(nr-.02,H+.25),(nr-.05,H+.235),(0,H+.235)],.02)
        o=lathe('lid',pts,lm,seg=160)
        for v in o.data.vertices:
            if H+.08<v.co.z<H+.22:
                a=math.atan2(v.co.y,v.co.x);f=1+.008*math.sin(a*40);v.co.x*=f;v.co.y*=f
        L.append(o)
    return L
def bottle(empty=False):
    R=.36;t=.035;out=rnd([(0,0),(R,0),(R,.95),(.19,1.32),(.19,1.5),(.225,1.53),(.225,1.6)],.13,9);inn=rnd([(.18,1.6),(.15,1.5),(.15,1.3),(R-t,.93),(R-t,.06),(0,.06)],.12,9);lathe('glass',out+inn,GLASS());L=[]
    if not empty:
        L.append(lathe('milk',rnd([(0,.055),(R-t+.003,.055),(R-t+.003,.93),(.153,1.3),(.153,1.4),(0,1.4)],.11,9),glow(mat('milk',(.97,.96,.91),.25,sss=.3),.3),dense=True))
        L.append(lathe('cap',rnd([(.24,1.52),(.245,1.6),(.2,1.635),(0,1.64)],.03),mat('cap',(.12,.28,.55),.25,metal=.8)))
    return L
def tin(empty=False):
    R=.42;H=1.0;rib=[]
    for i in range(120):
        z=.07+i*(H-.14)/119;rib.append((R-.012-(.012*(.5+.5*math.cos(i*2*math.pi/10)) if .22<z<.78 else 0),z))
    top=[(R-.02,H-.045),(0,H-.045)] if not empty else [(R-.02,H-.045),(R-.025,.04),(0,.04)]
    o=lathe('tin',[(0,.02),(R-.03,.02),(R-.02,0),(R+.004,0),(R+.004,.035),(R-.012,.055)]+rib+[(R-.012,H-.055),(R+.004,H-.035),(R+.004,H),(R-.02,H)]+top,STEEL(),angle=30);L=[o]
    if empty:
        d=lathe('lidoff',[(0,0),(.1,.008),(R*.55,0),(R*.6,.012),(R-.03,.0),(R-.03,-.006),(0,-.006)],STEEL());d.location=(.04,R+.02,H+.2);d.rotation_euler=(math.radians(58),math.radians(6),0)
    else:
        p=lathe('paper',[(R-.005,.09),(R-.003,.1),(R-.003,H-.1),(R-.005,H-.09)],mat('paper',(.025,.16,.1),.45),dense=True);L.append(p)
        q=lathe('band',[(R,.34),(R+.001,.345),(R+.001,.655),(R,.66)],mat('band',(.86,.84,.76),.5),dense=True);L.append(q)
    return L
def tub():
    m=mat('tub',(.9,.9,.88),.35,sss=.1);a=lathe('tub',rnd([(0,0),(.33,0),(.42,.72),(.46,.72),(.46,.75),(.41,.75)],.03),m,dense=True)
    b=lathe('bandt',[(.3585,.2),(.3598,.205),(.3995,.53),(.4,.535)],mat('bandt',(.05,.17,.42),.4),dense=True)
    f=lathe('foil',rnd([(.475,.745),(.47,.757),(.41,.758),(.4,.752),(0,.752)],.008),mat('foil',(.85,.86,.87),.22,metal=1),dense=True);bump(f.data.materials[0],9,.35)
    return [a,b,f]
def carton(bad=False):
    me=bpy.data.meshes.new('c');w=.34;h=1.05;r=.34;V=[(-w,-w,0),(w,-w,0),(w,w,0),(-w,w,0),(-w,-w,h),(w,-w,h),(w,w,h),(-w,w,h),(-w,0,h+r),(w,0,h+r),(-w,0,h+r+.17),(w,0,h+r+.17),(-.1,0,h+r-.02),(.1,0,h+r-.02)]
    F=[(3,2,1,0),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,9,8),(6,7,8,9),(5,13,9),(5,6,13),(6,9,13),(7,12,8),(7,4,12),(4,8,12)]
    me.from_pydata(V,[],F);m=glow(mat('carton',(.94,.94,.91),.42),.12);o=obj('carton',me,m,20);t=me
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=70 if bad else 14,use_grid_fill=True);bm.to_mesh(me);bm.free()
    blue=mat('blue',(.55,.035,.03),.42);me.materials.append(blue)
    for p in me.polygons:
        if .28<p.center.z<.72 and abs(p.normal.z)<.1:p.material_index=1
    me2=bpy.data.meshes.new('fin');y=.016;z0,z1=h+r-.03,h+r+.17;me2.from_pydata([(-w,-y,z0),(w,-y,z0),(w,y,z0),(-w,y,z0),(-w,-y,z1),(w,-y,z1),(w,y,z1),(-w,y,z1)],[],[(3,2,1,0),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)]);f=obj('fin',me2,m,20)
    for q in(o,f):
        q.rotation_euler=(0,0,math.radians(27))
        if bad and q is o:continue
        bv=q.modifiers.new('b','BEVEL');bv.width=.008;bv.segments=2;bv.limit_method='ANGLE';bv.angle_limit=.6
    return [o]
def cheese():
    bm=bmesh.new();n=20;A=math.radians(58);R=1.12;H=.52;V=[]
    for z in(0,H):
        V.append([bm.verts.new((0,0,z))]+[bm.verts.new((R*math.cos(-A/2+A*i/n),R*math.sin(-A/2+A*i/n),z)) for i in range(n+1)])
    lo,hi=V
    for i in range(1,n+1):bm.faces.new((lo[0],lo[i+1],lo[i]));bm.faces.new((hi[0],hi[i],hi[i+1]));bm.faces.new((lo[i],lo[i+1],hi[i+1],hi[i]))
    bm.faces.new((lo[0],lo[1],hi[1],hi[0]));bm.faces.new((lo[n+1],lo[0],hi[0],hi[n+1]))
    me=bpy.data.meshes.new('ch');bm.to_mesh(me);bm.free();m=mat('cheese',(.85,.5,.1),.45,sss=.35);o=obj('cheese',me,m,30);vary(m,(.86,.52,.12),(.8,.43,.07),3);bump(m,26,.12)
    random.seed(4);cut=[]
    for c,r in[((.35,-.2,.3),.075),((.62,-.36,.2),.1),((.84,-.47,.38),.06),((.5,-.3,.44),.04),((.75,-.05,.53),.1),((.45,.06,.53),.06),((.95,.2,.53),.07),((.2,-.12,.12),.045),((.9,-.5,.13),.05)]:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=c,segments=32,ring_count=16);s=bpy.context.object;s.scale=(1.15,1,.85);s.hide_render=True;bo=o.modifiers.new('x','BOOLEAN');bo.object=s;bo.operation='DIFFERENCE';bo.solver='EXACT';cut.append(s)
    bpy.context.view_layer.objects.active=o;bpy.context.view_layer.update()
    for x in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=x.name)
    for s in cut:bpy.data.objects.remove(s)
    rm=o.modifiers.new('r','REMESH');rm.mode='VOXEL';rm.voxel_size=.014;bpy.ops.object.modifier_apply(modifier='r')
    sm=o.modifiers.new('s','SMOOTH');sm.iterations=3;bpy.ops.object.modifier_apply(modifier='s')
    me=o.data;me.materials.clear();me.materials.append(m);rind=mat('rind',(.62,.2,.03),.5);me.materials.append(rind)
    for p in me.polygons:
        p.use_smooth=True;p.material_index=0
        if math.hypot(p.center.x,p.center.y)>R-.035:p.material_index=1
    for v in me.vertices:v.co.x-=.62
    o.rotation_euler=(0,0,math.radians(-14));return[o]
def produce(kind):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=160,ring_count=100,radius=.5);o=bpy.context.object;me=o.data
    for v in me.vertices:
        x,y,z=v.co;a=math.atan2(y,x);rr=math.hypot(x,y);n=noise.noise(v.co*1.6)*.02
        if kind=='tomato':
            k=1+.035*math.cos(a*5)*max(0,z*2)**1;v.co=Vector((x*k*1.06,y*k*1.06,z*.84-.17*math.exp(-(rr/.15)**2)*(z>0)))*(1+n)
        else:
            t=max(0,abs(z)*2-.9)/.1;s=1+(.17 if z>0 else .09)*t*t*(3-2*t);v.co=Vector((x*.8,y*.8,z*1.08*s))*(1+n)
    for p in me.polygons:p.use_smooth=True
    if kind=='tomato':
        m=mat('tom',(.62,.018,.008),.16,sss=.25,coat=.4);vary(m,(.66,.02,.008),(.5,.03,.01),2);me.materials.append(m);o.location.z=.41;g=mat('stem',(.06,.17,.02),.55,sss=.1)
        for i in range(6):
            a=i*math.pi/3+.3;cu=bpy.data.curves.new('s','CURVE');cu.dimensions='3D';cu.bevel_depth=.028;sp=cu.splines.new('BEZIER');sp.bezier_points.add(2)
            for bp,(r,z,w) in zip(sp.bezier_points,[(0,.69,1.3),(.15,.765,1),(.33,.765+.05*(i%2),.1)]):bp.co=(r*math.cos(a+r),r*math.sin(a+r),z);bp.radius=w;bp.handle_left_type=bp.handle_right_type='AUTO'
            q=bpy.data.objects.new('s',cu);q.scale=(1,1,1);sc.collection.objects.link(q);cu.materials.append(g)
        bpy.ops.mesh.primitive_cylinder_add(radius=.03,depth=.17,location=(.01,0,.78),rotation=(.25,.2,0));bpy.context.object.data.materials.append(g)
    else:
        m=mat('lem',(.88,.56,.02),.33,sss=.2,coat=.15);vary(m,(.9,.6,.03),(.86,.5,.015),2);bump(m,38,.3,2);me.materials.append(m);o.rotation_euler=(math.radians(8),math.radians(83),math.radians(-28));o.location.z=.405
    return[o]
# ---- mould: colonies of short fuzz with a pale rim
def mould(o,cols,seed=1,fuzz=14000,length=.022):
    bpy.context.view_layer.update();mw=o.matrix_world;random.seed(seed);me=o.data;ca=me.color_attributes.new('mould','FLOAT_COLOR','POINT');vg=o.vertex_groups.new(name='m');anyv=False
    for v in me.vertices:
        p=mw@v.co;w=0
        for c,r in cols:
            d=(p-Vector(c)).length/r+noise.noise(p*7)*.45+noise.noise(p*19)*.18;w=max(w,1-d)
        w=max(0,min(1,w*2.6));ca.data[v.index].color=(w,w,w,1)
        if w>.05:vg.add([v.index],w,'REPLACE');anyv=True
    fz=mat('fuzz',(.5,.55,.45),.9);t=fz.node_tree;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=6;tc=t.nodes.new('ShaderNodeTexCoord');r=t.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.36;e[0].color=(.07,.12,.075,1);e[1].position=.62;e[1].color=(.62,.66,.58,1);k=e.new(.5);k.color=(.24,.31,.22,1)
    t.links.new(tc.outputs['Object'],n.inputs['Vector']);t.links.new(n.outputs['Fac'],r.inputs['Fac']);t.links.new(r.outputs['Color'],t.nodes['Principled BSDF'].inputs['Base Color'])
    for m in list(me.materials):
        t=m.node_tree;p=t.nodes['Principled BSDF'];out=t.nodes['Material Output'];a=t.nodes.new('ShaderNodeVertexColor');a.layer_name='mould';q=t.nodes.new('ShaderNodeBsdfDiffuse');q.inputs['Color'].default_value=(.2,.25,.17,1);mx=t.nodes.new('ShaderNodeMixShader');t.links.new(a.outputs['Color'],mx.inputs['Fac']);t.links.new(p.outputs[0],mx.inputs[1]);t.links.new(q.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],out.inputs['Surface'])
    if not anyv:print('no mould on',o.name);return
    me.materials.append(fz);bpy.context.view_layer.objects.active=o;md=o.modifiers.new('p','PARTICLE_SYSTEM');ps=md.particle_system;s=ps.settings;s.type='HAIR';s.count=fuzz;s.hair_length=length*(.6 if o.name.startswith('fill') else 1);s.use_advanced_hair=True;s.factor_random=.012;s.length_random=.7;s.brownian_factor=.02;s.root_radius=.28;s.tip_radius=.12;s.radius_scale=.009;s.material=len(me.materials);s.display_step=3;s.render_step=3;ps.vertex_group_density='m';ps.seed=seed
FRONT=lambda x,z,R:(x,-math.sqrt(max(0,R*R-x*x)),z)
def build(n):
    bad=n.endswith('_bad');k=n.replace('_bad','')
    if k=='jar_empty':jar('jam',True);return
    if k=='tin_empty':tin(True);return
    if k=='bottle_empty':bottle(True);return
    P={'jam':lambda:jar('jam'),'honey':lambda:jar('honey'),'bottle':bottle,'tin':tin,'tub':tub,'carton':lambda:carton(bad),'cheese':cheese,'tomato':lambda:produce('tomato'),'lemon':lambda:produce('lemon')}[k]();
    if not bad:return
    C={'jam':[(FRONT(-.12,.74,.4),.3),(FRONT(.25,.5,.4),.17),((0,0,.77),.4)],'honey':[(FRONT(.05,.86,.35),.3),(FRONT(-.2,.52,.35),.15),((0,0,.9),.4)],'bottle':[(FRONT(.08,.86,.33),.27),(FRONT(-.18,.42,.33),.19),(FRONT(.2,.2,.33),.1)],'tin':[(FRONT(-.15,.86,.42),.25),(FRONT(.24,.3,.42),.2),((0,-.3,.96),.28)],'tub':[(FRONT(.1,.64,.4),.24),(FRONT(-.2,.25,.37),.16),((-.1,-.25,.75),.3)],'carton':[((-.1,-.37,1.02),.27),((.2,-.28,.42),.22),((-.3,-.3,.15),.15)],'cheese':[((-.1,-.28,.42),.24),((.3,-.48,.22),.19),((.15,-.02,.52),.24)],'tomato':[((-.15,-.45,.5),.25),((.28,-.36,.3),.16),((.12,-.3,.7),.13)],'lemon':[((-.2,-.4,.5),.26),((.28,-.33,.42),.17),((.02,-.2,.84),.15)]}[k]
    for i,o in enumerate(P):mould(o,C,seed=i+3,fuzz=16000)
def stage():
    bpy.ops.mesh.primitive_plane_add(size=12);f=bpy.context.object;f.is_shadow_catcher=True;f.data.materials.append(mat('floor',(.8,.82,.83),.5))
    def area(loc,rot,sx,sy,w,col=(1,1,1)):
        l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=w;l.color=col;o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot];sc.collection.objects.link(o)
    area((-.3,-.5,4),(5,-5,0),3,2,150,(.96,.98,1));area((-2.6,-3.4,2),(62,0,-38),1.2,2.4,70);area((3.2,-1.5,1.6),(75,0,65),.5,2.6,26)
    for x in(-1.7,1.7):
        bpy.ops.mesh.primitive_plane_add(size=2,location=(x,.9,.9),rotation=(0,math.pi/2,0));d=bpy.context.object;d.data.materials.append(mat('dark',(.05,.06,.06),.8));d.visible_camera=False;d.visible_shadow=False;d.visible_diffuse=False;d.scale=(1,.35,1)
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.86,.9,.92,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
    c=bpy.data.cameras.new('c');c.type='PERSP';c.lens=135;o=bpy.data.objects.new('c',c);d=8.6;p=math.radians(9);o.location=(0,-d*math.cos(p),.72+d*math.sin(p));o.rotation_euler=(math.pi/2-p,0,0);sc.collection.objects.link(o);sc.camera=o
    r=sc.render;r.engine='CYCLES';r.film_transparent=True;sc.cycles.film_transparent_glass=True;r.resolution_x=int(RES*.84);r.resolution_y=RES;c.sensor_fit='VERTICAL';c.sensor_height=30;sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=14;sc.cycles.transmission_bounces=10;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA'
    try:
        pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices()
        for q in pr.devices:q.use=True
        sc.cycles.device='GPU'
    except Exception as e:print('no GPU',e)
    sc.view_settings.view_transform='AgX';sc.view_settings.exposure=.3
    try:sc.view_settings.look='AgX - Punchy'
    except Exception as e:print(e)
base=None
for n in names:
    for o in list(bpy.data.objects):bpy.data.objects.remove(o)
    try:
        build(n);stage();sc.render.filepath=f'//out/{n}.png';sc.render.filepath=bpy.path.abspath(f'{args[3]}/{n}.png');bpy.ops.render.render(write_still=True);print('done',n)
    except Exception as e:
        import traceback;traceback.print_exc();print('failed',n)
